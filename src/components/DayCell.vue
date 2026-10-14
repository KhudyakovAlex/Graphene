<script setup lang="ts">
defineProps<{ label: string; disabled?: boolean; weekday?: boolean }>();
</script>

<template>
  <button class="g-day" type="button" :disabled="disabled" :data-weekday="weekday ? 'yes' : 'default'">
    {{ label }}
  </button>
</template>
