// 阶段 1 的固定展示样本。树、提纲和正文复用同一份标题，不访问本地路径。
const file = "观星笔记.md";
const sections = ["出发前的准备", "适应黑暗", "返程记录"] as const;

export const sample = {
  file,
  title: "山野观星笔记",
  sections,
  current: sections[1],
  tree: [
    { name: "我的笔记", depth: 0, folder: "down" },
    { name: "户外", depth: 1, folder: "down" },
    { name: file, depth: 2 },
    { name: "山脊徒步.md", depth: 2 },
    { name: "露营清单.md", depth: 2 },
    { name: "摄影", depth: 1, folder: "right" },
    { name: "技术", depth: 1, folder: "right" },
    { name: "读书摘录", depth: 1, folder: "right" },
    { name: "随笔.md", depth: 1 },
  ],
  recent: [file, "周末路线.md", "构图练习.md", "阅读清单.md", "随笔.md"],
};
