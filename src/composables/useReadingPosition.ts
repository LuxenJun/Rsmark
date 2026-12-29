import { nextTick, watch, type Ref } from "vue";

export function useReadingPosition(viewport: Ref<HTMLElement | null>, width: Ref<number>) {
  watch(width, async () => {
    const view = viewport.value;
    if (!view || view.scrollTop === 0) return;

    // 在 Grid 更新前找到顶部可见块。浏览器会把补偿后的滚动值限制在文首和文末之间。
    const top = view.getBoundingClientRect().top;
    const blocks = view.querySelectorAll<HTMLElement>("article > :not(ul), article > ul > li");
    const anchor = Array.from(blocks).find(block => block.getBoundingClientRect().bottom > top);
    if (!anchor) return;
    const offset = anchor.getBoundingClientRect().top - top;
    await nextTick();
    if (view.isConnected) {
      view.scrollTop += anchor.getBoundingClientRect().top - view.getBoundingClientRect().top - offset;
    }
  });
}
