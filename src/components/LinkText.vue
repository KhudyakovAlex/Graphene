<script setup lang="ts">
defineProps<{
  href: string;
  size?: "s" | "m" | "l";
  state?: "default" | "hover" | "focus" | "disabled" | "pressed";
}>();
</script>

<template>
  <a class="g-link" :href="href" :data-size="size ?? 'm'" :data-state="state"><slot /></a>
</template>
