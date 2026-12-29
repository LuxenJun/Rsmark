<script setup lang="ts">
import { computed, ref } from "vue";
import WindowToolbar from "./components/WindowToolbar.vue";
import SidebarPanel from "./components/SidebarPanel.vue";
import FileList from "./components/FileList.vue";
import ReadingSample from "./components/ReadingSample.vue";
import { useSidebar } from "./composables/useSidebar";
import { useReadingPosition } from "./composables/useReadingPosition";
import { sample } from "./samples/stargazing";
import "./style.css";

const workspace = ref<HTMLElement | null>(null);
const reader = ref<HTMLElement | null>(null);
const panels = ["files", "outline"] as const;
const { available, widths, expanded, drag, toggle, startDrag, moveDrag, endDrag } = useSidebar(workspace);
const readingWidth = computed(() => available.value - widths.value.files - widths.value.outline);
useReadingPosition(reader, readingWidth);
</script>
<template>
  <WindowToolbar :file-name="sample.file" />
  <div
    ref="workspace"
    class="workspace"
    :class="{ dragging: drag }"
    :style="{ '--files': widths.files + 'px', '--outline': widths.outline + 'px', '--reading': readingWidth + 'px' }"
  >
    <SidebarPanel
      v-for="panel in panels"
      :key="panel"
      :panel="panel"
      :expanded="expanded[panel]"
      :dragging="drag?.panel === panel"
      @toggle="toggle(panel)"
      @start="startDrag(panel, $event)"
      @move="moveDrag"
      @end="endDrag"
    >
      <FileList v-if="panel === 'files'" />
      <template v-else>
        <strong class="row"><i class="icon down" />{{ sample.title }}</strong>
        <ul class="chapters">
          <li v-for="title in sample.sections" :key="title" :class="{ selected: title === sample.current }">
            {{ title }}
          </li>
        </ul>
      </template>
    </SidebarPanel>
    <main ref="reader" aria-label="示例正文" tabindex="0">
      <ReadingSample />
    </main>
  </div>
</template>
