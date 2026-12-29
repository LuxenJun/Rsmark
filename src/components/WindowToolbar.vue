<script setup lang="ts">
import type { OpenTarget } from "../services/open";

defineProps<{ fileName?: string; dirty: boolean; pending: OpenTarget | null }>();
defineEmits<{ open: [] }>();
</script>

<template>
  <header class="toolbar">
    <div class="commands">
      <button disabled title="菜单" aria-label="菜单"><i class="icon menu" /></button>
      <span class="divider" />
      <button :disabled="!!pending" title="打开文件" aria-label="打开文件" @click="$emit('open')"><i class="icon open" />打开</button>
      <button disabled><i class="icon save" />保存</button>
      <span class="divider" />
      <button disabled title="撤销" aria-label="撤销"><i class="icon undo" /></button>
      <button disabled title="重做" aria-label="重做"><i class="icon redo" /></button>
    </div>
    <div class="document" aria-label="文档状态" role="status">
      <span class="truncate" :title="fileName">{{ fileName ?? "未打开文档" }}</span>
      <span v-if="pending" class="progress">{{ pending === "file" ? "正在打开…" : "正在选择目录…" }}</span>
      <span v-else-if="fileName" class="status" :class="{ saved: !dirty }">{{ dirty ? "未保存" : "已保存" }}</span>
    </div>
    <div class="modes">
      <button disabled :aria-pressed="!!fileName"><i class="icon book" />阅读</button>
      <button disabled aria-pressed="false"><i class="icon pencil" />编辑</button>
    </div>
  </header>
</template>
