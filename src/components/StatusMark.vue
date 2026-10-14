<script setup lang="ts">
defineProps<{ type: "success" | "warning" | "danger" | "info" | "neutral"; label?: string }>();
</script>

<template>
  <span class="g-status" :data-type="type">
    <span class="g-status__mark" :data-type="type" />
    <span v-if="label">{{ label }}</span>
  </span>
</template>
