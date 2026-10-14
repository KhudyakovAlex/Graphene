<script setup lang="ts">
defineProps<{ type: "warning" | "danger" | "info"; position?: string }>();
</script>

<template>
  <div class="g-marker" :data-type="type" :data-position="position">
    <span class="g-status__mark" :data-type="type" />
    <slot />
  </div>
</template>
