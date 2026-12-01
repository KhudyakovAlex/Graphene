<script setup lang="ts">
withDefaults(
  defineProps<{
    time?: string;
    seconds?: string;
    date?: string;
    zone?: string;
  }>(),
  {
    time: "11:29",
    seconds: ":05",
    date: "24.09.2026, Четверг",
    zone: "Саратов — UTC+4",
  },
);
</script>

<template>
  <div class="g-menu-clock">
    <div class="g-menu-clock__time">
      <span class="g-text-display-l">{{ time }}</span>
      <span class="g-menu-clock__seconds g-text-display-s">{{ seconds }}</span>
    </div>
    <div class="g-menu-clock__meta">
      <div class="g-menu-clock__date g-text-label-m">{{ date }}</div>
      <div class="g-menu-clock__zone g-text-body-s">{{ zone }}</div>
    </div>
  </div>
</template>
