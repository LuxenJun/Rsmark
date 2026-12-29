import { computed, onMounted, onUnmounted, reactive, ref, type Ref } from "vue";

export type Panel = "files" | "outline";

const minimum = { files: 160, outline: 140 };
const collapsed = 32;
const readingMinimum = 400;

export function useSidebar(container: Ref<HTMLElement | null>) {
  const available = ref(1200);
  const expanded = reactive({ files: true, outline: true });
  const preferred = reactive({ files: 240, outline: 220 });
  const drag = ref<{
    panel: Panel;
    pointer: number;
    handle: HTMLElement;
    origin: number;
    start: number;
    width: number;
    otherWidth: number;
  }>();
  let frame = 0;
  let observer: ResizeObserver;

  const widths = computed(() => {
    const space = available.value - readingMinimum;
    const move = drag.value;
    if (move) {
      return move.panel === "files"
        ? { files: move.width, outline: move.otherWidth }
        : { files: move.otherWidth, outline: move.width };
    }
    // 先给提纲留出下限，再分配文件栏。缩窗只改变显示值，保留两栏偏好。
    const outlineFloor = expanded.outline ? minimum.outline : collapsed;
    const files = expanded.files
      ? Math.max(minimum.files, Math.min(preferred.files, space - outlineFloor))
      : collapsed;
    const outline = expanded.outline
      ? Math.max(outlineFloor, Math.min(preferred.outline, space - files))
      : collapsed;
    return { files, outline };
  });

  function startDrag(panel: Panel, event: PointerEvent) {
    if (drag.value || event.button !== 0 || !event.isPrimary) return;
    const handle = event.currentTarget as HTMLElement;
    handle.setPointerCapture(event.pointerId);
    const start = widths.value[panel];
    drag.value = {
      panel, handle, start, width: start, origin: event.clientX, pointer: event.pointerId,
      otherWidth: widths.value[panel === "files" ? "outline" : "files"],
    };
  }

  function updateWidth(x: number) {
    const move = drag.value;
    if (!move) return;
    const limit = available.value - move.otherWidth - readingMinimum;
    move.width = Math.max(minimum[move.panel], Math.min(limit, move.start + x - move.origin));
  }

  let latestX = 0;
  function moveDrag(event: PointerEvent) {
    if (event.pointerId !== drag.value?.pointer) return;
    latestX = event.clientX;
    if (!frame) {
      frame = requestAnimationFrame(() => {
        frame = 0;
        updateWidth(latestX);
      });
    }
  }

  function endDrag(event?: PointerEvent) {
    const move = drag.value;
    if (!move || (event && event.pointerId !== move.pointer)) return;
    cancelAnimationFrame(frame);
    frame = 0;
    // 松开可能早于下一帧。取消、失焦或捕获丢失时直接丢弃预览。
    if (event?.type === "pointerup") {
      updateWidth(event.clientX);
      if (move.width !== move.start) preferred[move.panel] = move.width;
    }
    drag.value = undefined;
    if (move.handle.hasPointerCapture(move.pointer)) move.handle.releasePointerCapture(move.pointer);
  }

  function toggle(panel: Panel) {
    endDrag();
    expanded[panel] = !expanded[panel];
  }

  const cancel = () => endDrag();
  onMounted(() => {
    const element = container.value!;
    available.value = element.clientWidth;
    observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width !== available.value) {
        endDrag();
        available.value = entry.contentRect.width;
      }
    });
    observer.observe(element);
    window.addEventListener("blur", cancel);
  });

  onUnmounted(() => {
    observer.disconnect();
    window.removeEventListener("blur", cancel);
    endDrag();
  });

  return { available, expanded, widths, drag, toggle, startDrag, moveDrag, endDrag };
}
