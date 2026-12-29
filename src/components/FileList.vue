<script setup lang="ts">
import { sample } from "../samples/stargazing";
</script>

<template>
  <ul aria-label="文件树">
    <li
      v-for="item in sample.tree"
      :key="item.name"
      class="row"
      :class="{ selected: item.name === sample.file }"
      :style="{ '--depth': item.depth }"
    >
      <i v-if="item.folder" class="icon" :class="item.folder" />
      <i class="icon" :class="item.folder ? 'folder' : 'file'" />
      <span class="truncate" :title="item.name">{{ item.name }}</span>
    </li>
  </ul>
  <strong class="recent">最近使用</strong>
  <ul aria-label="最近使用">
    <li v-for="name in sample.recent" :key="name" class="row">
      <i class="icon file" /><span class="truncate" :title="name">{{ name }}</span>
    </li>
  </ul>
</template>
