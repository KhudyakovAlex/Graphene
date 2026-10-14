<script setup lang="ts">
defineProps<{
  width: 1920 | 1440 | 1280;
  title: string;
  header?: boolean;
  dock?: boolean;
}>();
</script>

<template>
  <div class="g-shell" :data-width="width">
    <header v-if="header !== false" class="g-shell__header">{{ title }}</header>
    <div class="g-shell__body">
      <slot name="dock" />
      <main>
        <h1>{{ title }}</h1>
        <slot />
      </main>
    </div>
  </div>
</template>
