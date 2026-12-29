<script setup lang="ts">
import { sample } from "../samples/stargazing";
</script>

<template>
  <article>
    <h1>{{ sample.title }}</h1>
    <p>傍晚六点，我们沿着防火道走上山脊。最后一线天光退到松林背后，东边的天空已经能看见<span class="link">猎户座</span>腰带上排成一线的三颗星。</p>
    <h2>{{ sample.sections[0] }}</h2>
    <ul>
      <li><strong>查月相</strong>，选在新月前后出发，避开明亮的月光。</li>
      <li><strong>选地点</strong>，找一片视野开阔、远离路灯的空地。</li>
    </ul>
    <p class="source"><span>##</span> {{ sample.current }}</p>
    <p>关掉白光手电，把手机收进口袋。等了约二十分钟，原本空白的天区里，渐渐浮出了许多暗星。</p>
    <blockquote>记下第一颗看见的星，再画出它与山脊的相对位置。</blockquote>
    <h2>{{ sample.sections[2] }}</h2>
    <p>下山时沿原路返回，经过岔路口时停下来核对了一次地图。</p>
    <p>八点四十分，我们回到山脚。翻开笔记才发现，两次画下的三颗星已经偏离了松树顶端，最后一张草图上还能辨认出南边那条低矮的山脊。</p>
    <p>下次带上红光手电和一块硬写字板。站在风口时，纸页总是卷起来，铅笔在纸上留下了几条意外的弧线。</p>
  </article>
</template>
