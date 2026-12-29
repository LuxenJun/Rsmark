<script setup lang="ts">
defineProps<{ fileName: string }>();
</script>

<template>
  <header class="toolbar">
    <div class="commands">
      <button disabled title="菜单" aria-label="菜单"><i class="icon menu" /></button>
      <span class="divider" />
      <button disabled><i class="icon open" />打开</button>
      <button disabled><i class="icon save" />保存</button>
      <span class="divider" />
      <button disabled title="撤销" aria-label="撤销"><i class="icon undo" /></button>
      <button disabled title="重做" aria-label="重做"><i class="icon redo" /></button>
    </div>
    <div class="document" aria-label="示例文件状态">
      <span class="truncate" :title="fileName">{{ fileName }}</span>
      <span class="status">未保存</span>
    </div>
    <div class="modes">
      <button disabled aria-pressed="false"><i class="icon book" />阅读</button>
      <button disabled aria-pressed="true"><i class="icon pencil" />编辑</button>
    </div>
  </header>
</template>
