<script setup lang="ts">
import { computed } from "vue";
import Icon from "./Icon.vue";
import { useKeyedRoving, type RovingEntry } from "./roving-tabindex";

export type SelectMenuSize = "l" | "m" | "s";
export type SelectMenuState = "active" | "disabled";
export type SelectMenuPreview = "default" | "hover";
export type SelectMenuItem = { label: string; state?: SelectMenuState; preview?: SelectMenuPreview };

const props = withDefaults(
  defineProps<{
    size?: SelectMenuSize;
    label?: string;
    items?: SelectMenuItem[];
  }>(),
  { size: "m" },
);

const textClass: Record<SelectMenuSize, string> = {
  l: "g-text-body-l",
  m: "g-text-body-m",
  s: "g-text-body-s",
};

const emit = defineEmits<{ select: [string] }>();

const specimen: SelectMenuItem[] = [
  { label: "Selected option", state: "active", preview: "default" },
  { label: "Option two", preview: "hover" },
  { label: "Option three", preview: "default" },
  { label: "Option disabled", state: "disabled", preview: "default" },
];

const rows = computed(() =>
  (props.items ?? specimen).map((item, index) => ({
    item,
    key: `${index}:${item.label}`,
  })),
);

const roving = useKeyedRoving(
  computed<RovingEntry[]>(() =>
    rows.value.map(({ item, key }) => ({
      key,
      disabled: item.state === "disabled",
      selected: item.state === "active",
    })),
  ),
);

function choose(item: SelectMenuItem) {
  if (item.state === "disabled") return;
  emit("select", item.label);
}

defineExpose({ focusActive: () => roving.focusActive() });
</script>

<template>
  <div
    class="g-select-menu"
    role="listbox"
    :aria-label="label"
    :data-size="size"
    :tabindex="roving.hasEnabled ? undefined : 0"
    @keydown="roving.onLinearKey"
  >
    <button
      v-for="{ item, key } in rows"
      :key="key"
      :ref="(el) => roving.setEl(key, el)"
      type="button"
      class="g-select-menu__item"
      :data-state="item.state"
      :data-preview="item.preview"
      :disabled="item.state === 'disabled'"
      role="option"
      :tabindex="roving.tabindex(key)"
      :aria-selected="item.state === 'active' ? 'true' : 'false'"
      @click="choose(item)"
    >
      <span :class="textClass[size]">{{ item.label }}</span>
      <Icon v-if="item.state === 'active'" name="check" />
    </button>
  </div>
</template>
