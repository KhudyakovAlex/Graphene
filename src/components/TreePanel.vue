<script setup lang="ts">
import Icon from "./Icon.vue";

defineProps<{
  items: Array<{
    label: string;
    role?: "group" | "leaf";
    open?: boolean;
    state?: string;
    depth?: 0 | 1;
  }>;
}>();
defineEmits<{ toggle: [string] }>();
</script>

<template>
  <div class="g-tree">
    <div v-for="item in items" :key="item.label" class="g-tree__row" :data-state="item.state" :style="{ paddingLeft: (item.depth ?? 0) * 32 + 'px' }">
      <button v-if="item.role !== 'leaf'" class="g-button" data-family="icon" data-size="s" type="button" @click="$emit('toggle', item.label)">
        <Icon v-if="item.open" name="minus" />
      </button>
      <Icon :name="item.role === 'leaf' ? 'elektro' : 'group'" />
      <span>{{ item.label }}</span>
    </div>
  </div>
</template>
