import { invoke } from "@tauri-apps/api/core";
import { message, open } from "@tauri-apps/plugin-dialog";
import { readFile } from "@tauri-apps/plugin-fs";

export interface Directory {
  path: string;
  name: string;
  accessible: boolean;
}

type LineEnding = "none" | "LF" | "CRLF" | "CR" | "mixed";

export interface DocumentData {
  path: string;
  fileName: string;
  content: string;
  format: {
    encoding: "UTF-8";
    bom: boolean;
    lineEnding: LineEnding;
    trailingNewline: boolean;
  };
}

export type OpenTarget = "file" | "directory";
type OpenResult =
  | { kind: "cancelled" | "unchanged" }
  | { kind: "directory"; directory: Directory }
  | { kind: "file"; document: DocumentData }
  | { kind: "error"; operation: "select" | "directory" | "read" | "decode"; message: string };

function baseName(path: string) {
  return path.replace(/[\\/]+$/, "").split(/[\\/]/).pop() || path;
}

export function parentDirectory(path: string): Directory {
  const parent = path.slice(0, Math.max(path.lastIndexOf("\\"), path.lastIndexOf("/")) + 1);
  return { path: parent, name: baseName(parent), accessible: false };
}

function accessReason(error: unknown) {
  const detail = String(error);
  if (/missing|not found|os error [23]\b|找不到/i.test(detail)) return "路径已失效，请重新选择。";
  if (/denied|forbidden|not allowed|os error 5\b|拒绝访问/i.test(detail)) return "没有访问权限，请检查权限后重试。";
  if (/os error 3[23]\b/.test(detail)) return "文件被其他程序独占，请关闭后重试。";
  return "请确认路径仍可访问后重试。";
}

async function checkDirectory(path: string): Promise<OpenResult> {
  const name = baseName(path);
  try {
    await invoke("check_directory", { path });
    return { kind: "directory", directory: { path, name, accessible: true } };
  } catch (error) {
    return { kind: "error", operation: "directory", message: "无法访问文件夹「" + name + "」。" + accessReason(error) };
  }
}

function lineEndingOf(content: string): LineEnding {
  let ending: LineEnding = "none";
  for (const [separator] of content.matchAll(/\r\n?|\n/g)) {
    const next = separator === "\r\n" ? "CRLF" : separator === "\n" ? "LF" : "CR";
    if (ending !== "none" && next !== ending) return "mixed";
    ending = next;
  }
  return ending;
}

async function readDocument(path: string): Promise<OpenResult> {
  const fileName = baseName(path);
  if (!/\.(md|markdown)$/i.test(fileName)) {
    return { kind: "error", operation: "read", message: "无法打开「" + fileName + "」。请选择 Markdown 文件。" };
  }

  let bytes: Uint8Array;
  try {
    bytes = await readFile(path);
  } catch (error) {
    return { kind: "error", operation: "read", message: "无法读取「" + fileName + "」。" + accessReason(error) };
  }

  const bom = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
  let content: string;
  try {
    // TextDecoder 自动移除一次 UTF-8 BOM，正文内的 U+FEFF 仍保留。
    content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return { kind: "error", operation: "decode", message: "无法解码「" + fileName + "」。请使用 UTF-8 编码。" };
  }
  return {
    kind: "file",
    document: {
      path, fileName, content,
      format: { encoding: "UTF-8", bom, lineEnding: lineEndingOf(content), trailingNewline: /[\r\n]$/.test(content) },
    },
  };
}

export async function choose(target: OpenTarget, currentPath?: string): Promise<OpenResult> {
  let path: string | null;
  try {
    path = target === "directory"
      ? await open({ title: "选择文件夹", directory: true, recursive: false, multiple: false })
      : await open({ title: "打开 Markdown 文件", multiple: false, filters: [{ name: "Markdown", extensions: ["md", "markdown"] }] });
  } catch {
    const label = target === "file" ? "文件" : "文件夹";
    return { kind: "error", operation: "select", message: "无法打开" + label + "选择器，请重试。" };
  }
  if (path === null) return { kind: "cancelled" };
  if (target === "directory") return checkDirectory(path);
  if (path === currentPath) return { kind: "unchanged" };
  return readDocument(path);
}

export async function askBeforeSwitch(fileName: string) {
  return message("「" + fileName + "」有未保存的修改，是否保存后再打开其他文件？", {
    title: "RsMark",
    kind: "warning",
    buttons: { yes: "保存", no: "放弃修改", cancel: "取消" },
  });
}
