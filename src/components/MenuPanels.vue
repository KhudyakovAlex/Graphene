<script setup lang="ts">
import MenuToggle from "./MenuToggle.vue";

withDefaults(
  defineProps<{
    title?: string;
    density?: "expanded" | "collapsed";
  }>(),
  { title: "Панели", density: "expanded" },
);
const emit = defineEmits<{ "update:density": ["expanded" | "collapsed"] }>();

function setView(view: "list" | "grid") {
  emit("update:density", view === "list" ? "expanded" : "collapsed");
}
</script>

<template>
  <div class="g-menu-panels" :data-density="density">
    <div class="g-menu-panels__head">
      <div class="g-menu-panels__title g-text-body-m">{{ title }}</div>
      <MenuToggle :view="density === 'collapsed' ? 'grid' : 'list'" @update:view="setView" />
    </div>
    <div class="g-menu-panels__groups">
      <slot />
    </div>
  </div>
</template>
