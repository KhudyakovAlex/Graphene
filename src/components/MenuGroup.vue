<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    heading?: boolean;
    density?: "expanded" | "collapsed";
  }>(),
  { heading: true, density: "expanded" },
);
</script>

<template>
  <div class="g-menu-group" :data-density="density">
    <div v-if="heading && title" class="g-menu-group__title g-text-body-m">{{ title }}</div>
    <div class="g-menu-group__items">
      <slot />
    </div>
  </div>
</template>
