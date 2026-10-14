<script setup lang="ts">
import Icon from "./Icon.vue";
import type { IconName } from "./icons";

defineProps<{
  user: string;
  time: string;
  date: string;
  zone: string;
  layoutTitle: string;
  layoutCurrent: string;
  product: string;
  build: string;
  groups: Array<{ title?: string; items: Array<{ id: string; label: string; icon: IconName; state?: string }> }>;
}>();
</script>

<template>
  <aside class="g-dock">
    <div>{{ user }}</div>
    <div>{{ time }}<div>{{ date }} {{ zone }}</div></div>
    <div v-for="group in groups" :key="group.title ?? group.items[0]?.id">
      <div v-if="group.title">{{ group.title }}</div>
      <button v-for="item in group.items" :key="item.id" class="g-nav" type="button" :data-state="item.state" :disabled="item.state === 'disabled'">
        <Icon :name="item.icon" />
        <span>{{ item.label }}</span>
      </button>
    </div>
    <div>{{ layoutTitle }} {{ layoutCurrent }}</div>
    <div>{{ product }} {{ build }}</div>
  </aside>
</template>
