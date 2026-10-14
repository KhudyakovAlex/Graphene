<script setup lang="ts">
defineProps<{ title?: string }>();
</script>

<template>
  <form class="g-login" @submit.prevent>
    <div><slot /></div>
    <slot name="submit" />
  </form>
</template>
