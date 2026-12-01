<script setup lang="ts">
import { computed } from "vue";
import DataListItem, { type DataListPreview, type DataListState, type DataListStatus } from "./DataListItem.vue";
import { useKeyedRoving, type RovingEntry } from "./roving-tabindex";

export type DataListEntry = {
  id: string;
  title: string;
  supporting?: string;
  meta?: string;
  aside?: string;
  status?: DataListStatus;
  statusLabel?: string;
  state?: DataListState;
  preview?: DataListPreview;
};

const props = defineProps<{
  title: string;
  items: DataListEntry[];
}>();

const emit = defineEmits<{ select: [id: string] }>();

const roving = useKeyedRoving(
  computed<RovingEntry[]>(() =>
    props.items.map((item) => ({
      key: item.id,
      disabled: item.state === "disabled",
      selected: item.state === "selected",
    })),
  ),
);
</script>

<template>
  <section class="g-data-list">
    <header class="g-data-list__head">
      <span class="g-text-label-l">{{ title }}</span>
    </header>
    <div
      role="listbox"
      :aria-label="title"
      :tabindex="roving.hasEnabled ? undefined : 0"
      @keydown="roving.onLinearKey"
    >
      <DataListItem
        v-for="(item, index) in items"
        :key="item.id"
        :ref="(el) => roving.setEl(item.id, el)"
        :title="item.title"
        :supporting="item.supporting"
        :meta="item.meta"
        :aside="item.aside"
        :status="item.status"
        :status-label="item.statusLabel"
        :state="item.state"
        :preview="item.preview"
        :divider="index < items.length - 1"
        :tab-index="roving.tabindex(item.id)"
        @select="emit('select', item.id)"
      />
    </div>
  </section>
</template>
