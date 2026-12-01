<script setup lang="ts">
import Button from "./Button.vue";
import LabelHeader from "./LabelHeader.vue";

export type HeaderTab = {
  id: string;
  label: string;
  selected?: boolean;
  state?: "disabled";
  preview?: "default" | "hover" | "focus";
};

withDefaults(
  defineProps<{
    type?: "single" | "more";
    title: string;
    tabs?: HeaderTab[];
  }>(),
  { type: "single", tabs: () => [] },
);

defineEmits<{
  close: [id?: string];
  select: [id: string];
}>();
</script>

<template>
  <div class="g-screen-header" :data-type="type" :role="type === 'more' ? 'tablist' : undefined">
    <template v-if="type === 'single'">
      <div class="g-screen-header__main">
        <span class="g-text-body-l">{{ title }}</span>
      </div>
      <Button family="windows" size="m" icon="close-large" aria-label="Закрыть" @click="$emit('close')" />
    </template>
    <template v-else>
      <LabelHeader :label="title" type="primary" @close="$emit('close', 'primary')" @select="$emit('select', 'primary')" />
      <div v-if="tabs.length" class="g-screen-header__more">
        <LabelHeader
          v-for="tab in tabs"
          :key="tab.id"
          :label="tab.label"
          type="secondary"
          :selected="tab.selected"
          :state="tab.state"
          :preview="tab.preview"
          @close="$emit('close', tab.id)"
          @select="$emit('select', tab.id)"
        />
      </div>
    </template>
  </div>
</template>
