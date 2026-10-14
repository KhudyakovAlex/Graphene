<script setup lang="ts">
withDefaults(defineProps<{ orientation?: "horizontal" | "vertical"; decorative?: boolean }>(), {
  orientation: "horizontal",
});
</script>

<template>
  <hr
    v-if="orientation === 'horizontal'"
    class="g-divider"
    data-orientation="horizontal"
    :role="decorative ? undefined : 'separator'"
    :aria-hidden="decorative ? 'true' : undefined"
  />
  <div
    v-else
    class="g-divider"
    data-orientation="vertical"
    :role="decorative ? undefined : 'separator'"
    :aria-hidden="decorative ? 'true' : undefined"
  />
</template>
