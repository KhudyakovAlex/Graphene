<script setup lang="ts">
defineProps<{ kind: "door" | "fire" | "connection"; state: "on" | "off" }>();
</script>

<template>
  <span class="g-status" :data-kind="kind" :data-state="state">
    <span v-if="state === 'on'" class="g-status__mark" :data-type="kind === 'door' ? 'warning' : kind === 'fire' ? 'danger' : 'success'" />
    {{ kind }}
  </span>
</template>
