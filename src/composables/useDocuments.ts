import { computed, ref } from "vue";
import { askBeforeSwitch, choose, parentDirectory, type Directory, type DocumentData, type OpenTarget } from "../services/open";

interface ActiveDocument extends DocumentData {
  documentId: number;
  savedContent: string;
}

// DEV-07/08 接入后，只有写入成功且基线追上当前内容才允许离开。
interface SaveActions {
  waitForIdle: () => Promise<boolean>;
  save: (document: ActiveDocument) => Promise<boolean>;
}

export function useDocuments(writes?: SaveActions) {
  const active = ref<ActiveDocument | null>(null);
  const selectedRoot = ref<Directory | null>(null);
  const root = computed(() => selectedRoot.value ?? (active.value ? parentDirectory(active.value.path) : null));
  const dirty = computed(() => active.value !== null && active.value.content !== active.value.savedContent);
  const pending = ref<OpenTarget | null>(null);
  const error = ref("");
  let nextId = 1;

  async function canLeave() {
    const previous = active.value;
    if (!previous) return true;
    if (writes && !await writes.waitForIdle()) {
      error.value = "保存失败，已保留当前文档。";
      return false;
    }
    if (!dirty.value) return true;
    const answer = await askBeforeSwitch(previous.fileName);
    if (answer === "放弃修改") return true;
    if (answer !== "保存") return false;
    if (!writes || !await writes.save(previous) || dirty.value) {
      error.value = "修改尚未全部保存，已保留当前文档。";
      return false;
    }
    return true;
  }

  async function openTarget(target: OpenTarget) {
    if (pending.value) return;
    pending.value = target;
    error.value = "";
    try {
      const result = await choose(target, active.value?.path);
      if (result.kind === "error") {
        error.value = result.message;
      } else if (result.kind === "directory") {
        selectedRoot.value = result.directory;
      } else if (result.kind === "file" && await canLeave()) {
        active.value = { ...result.document, documentId: nextId++, savedContent: result.document.content };
      }
    } catch {
      error.value = "无法完成切换，已保留当前文档。请重试。";
    } finally {
      pending.value = null;
    }
  }

  return { active, root, dirty, pending, error, openTarget };
}
