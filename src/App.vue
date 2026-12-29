<script setup lang="ts">
import { computed, ref, watch } from "vue";
import WindowToolbar from "./components/WindowToolbar.vue";
import SidebarPanel from "./components/SidebarPanel.vue";
import { useDocuments } from "./composables/useDocuments";
import { useSidebar } from "./composables/useSidebar";
import { useReadingPosition } from "./composables/useReadingPosition";
import "./style.css";

const workspace = ref<HTMLElement | null>(null);
const reader = ref<HTMLElement | null>(null);
const { active, root, dirty, pending, error, openTarget } = useDocuments();
const lines = computed(() => active.value?.content.split(/\r\n?|\n/) ?? []);
watch(active, () => reader.value?.scrollTo(0, 0), { flush: "post" });
const panels = ["files", "outline"] as const;
const { available, widths, expanded, drag, toggle, startDrag, moveDrag, endDrag } = useSidebar(workspace);
const readingWidth = computed(() => available.value - widths.value.files - widths.value.outline);
useReadingPosition(reader, readingWidth);
</script>
<template>
  <WindowToolbar :file-name="active?.fileName" :dirty="dirty" :pending="pending" @open="openTarget('file')" />
  <div v-if="error" class="open-error" role="alert">
    <span>{{ error }}</span>
    <button aria-label="关闭提示" title="关闭提示" @click="error = ''">×</button>
  </div>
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
      :busy="!!pending"
      @directory="openTarget('directory')"
      @toggle="toggle(panel)"
      @start="startDrag(panel, $event)"
      @move="moveDrag"
      @end="endDrag"
    >
      <template v-if="panel === 'files'">
        <ul v-if="root" aria-label="文件树">
          <li class="row root-row" :title="root.path">
            <i class="icon folder" /><span class="truncate">{{ root.name }}</span>
            <small v-if="root.accessible">已选择</small>
            <small v-else>待授权</small>
          </li>
        </ul>
        <button v-if="!root?.accessible" class="choose-root" :disabled="!!pending" @click="openTarget('directory')">
          <i class="icon folder" />打开文件夹
        </button>
      </template>
    </SidebarPanel>
    <main ref="reader" aria-label="文档正文" tabindex="0">
      <article v-if="active" :key="active.documentId" class="plain-text">
        <div v-for="(line, index) in lines" :key="index">{{ line }}</div>
      </article>
      <div v-else class="empty-document">
        <button :disabled="!!pending" @click="openTarget('file')"><i class="icon open" />打开 Markdown 文件</button>
      </div>
    </main>
  </div>
</template>
