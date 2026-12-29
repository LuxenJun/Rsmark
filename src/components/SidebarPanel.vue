<script setup lang="ts">
import { computed } from "vue";
import type { Panel } from "../composables/useSidebar";

const props = defineProps<{ panel: Panel; expanded: boolean; dragging: boolean }>();
defineEmits<{
  toggle: [];
  start: [event: PointerEvent];
  move: [event: PointerEvent];
  end: [event: PointerEvent];
}>();

const label = computed(() => props.panel === "files" ? "文件" : "提纲");
const action = computed(() => (props.expanded ? "收起" : "展开") + label.value + "栏");
</script>

<template>
  <aside :class="[panel, { collapsed: !expanded }]" :aria-label="label + '栏'">
    <div class="panel-title">
      <strong v-if="expanded">{{ panel === "files" ? "文件" : "文档提纲" }}</strong>
      <button v-if="expanded && panel === 'files'" disabled title="选择目录" aria-label="选择目录">
        <i class="icon open" />
      </button>
      <button
        :title="action"
        :aria-label="action"
        :aria-expanded="expanded"
        :aria-controls="panel"
        @click="$emit('toggle')"
      >
        <i class="icon" :class="expanded ? 'collapse' : 'restore'" />
      </button>
    </div>
    <div v-show="expanded" :id="panel" class="panel-body"><slot /></div>
    <div
      v-if="expanded"
      role="separator"
      aria-orientation="vertical"
      :aria-label="label + '栏宽度'"
      class="splitter"
      :class="{ active: dragging }"
      @pointerdown.prevent="$emit('start', $event)"
      @pointermove="$emit('move', $event)"
      @pointerup="$emit('end', $event)"
      @pointercancel="$emit('end', $event)"
      @lostpointercapture="$emit('end', $event)"
    />
  </aside>
</template>
