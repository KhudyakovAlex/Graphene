<script setup lang="ts">
import { computed, useId } from "vue";
import Button from "./Button.vue";
import Icon from "./Icon.vue";
import { useKeyedRoving, type RovingEntry } from "./roving-tabindex";

export type TreeLeafState = "selected";
export type TreeLeafPreview = "default" | "hover" | "focus" | "active";
export type TreeExpanderState = "default" | "hover" | "focus" | "active";

export type TreeLeaf = {
  id?: string;
  label: string;
  state?: TreeLeafState;
  preview?: TreeLeafPreview;
};

export type TreeGroup = {
  id?: string;
  label: string;
  open?: boolean;
  disabled?: boolean;
  /** Заморозка Tree_expander на витрине. Живая группа оставляет поле пустым. */
  expanderPreview?: TreeExpanderState;
  items: TreeLeaf[];
};

export type TreeFlatItem = {
  label: string;
  role?: "group" | "leaf";
  open?: boolean;
  state?: TreeLeafState;
  preview?: TreeLeafPreview;
  depth?: 0 | 1;
};

const props = withDefaults(
  defineProps<{
    /** Two-level structured groups (preferred per 13 Tree contract). */
    groups?: TreeGroup[];
    /** Legacy flat item list (backward compatible). */
    items?: TreeFlatItem[];
    /** Show Tree_toggle ("Раскрыть все" / "Свернуть все"). */
    showControls?: boolean;
  }>(),
  { showControls: false },
);

const emit = defineEmits<{
  toggle: [labelOrId: string];
  select: [labelOrId: string];
  "expand-all": [];
  "collapse-all": [];
}>();

const treeUid = useId();

function groupNodeKey(index: number, group: TreeGroup) {
  return `g:${index}:${group.id ?? group.label}`;
}

function leafNodeKey(index: number, group: TreeGroup, leaf: TreeLeaf) {
  return `l:${index}:${group.id ?? group.label}:${leaf.id ?? leaf.label}`;
}

function flatNodeKey(index: number, item: TreeFlatItem) {
  return `f:${index}:${item.label}`;
}

function itemsDomId(index: number) {
  return `${treeUid}-items-${index}`;
}

function labelDomId(index: number) {
  return `${treeUid}-label-${index}`;
}

const nodes = computed<Array<RovingEntry & { emitKey: string }>>(() => {
  if (props.groups) {
    const list: Array<RovingEntry & { emitKey: string }> = [];
    props.groups.forEach((group, index) => {
      const key = groupNodeKey(index, group);
      list.push({
        key,
        emitKey: group.id ?? group.label,
        disabled: !!group.disabled,
        expanded: !!group.open,
        parentKey: null,
      });
      if (!group.open) return;
      for (const leaf of group.items) {
        list.push({
          key: leafNodeKey(index, group, leaf),
          emitKey: leaf.id ?? leaf.label,
          selected: leaf.state === "selected",
          expanded: null,
          parentKey: key,
        });
      }
    });
    return list;
  }
  return (props.items ?? []).map((item, index) => ({
    key: flatNodeKey(index, item),
    emitKey: item.label,
    selected: item.role === "leaf" && item.state === "selected",
    expanded: item.role === "leaf" ? null : !!item.open,
    parentKey: null,
  }));
});

const roving = useKeyedRoving(nodes);

function toggleByKey(key: string) {
  const node = nodes.value.find((item) => item.key === key);
  if (node && !node.disabled) emit("toggle", node.emitKey);
}

function toggleGroup(group: TreeGroup) {
  if (group.disabled) return;
  emit("toggle", group.id ?? group.label);
}

function selectByKey(key: string) {
  const node = nodes.value.find((item) => item.key === key);
  if (node && node.expanded == null) emit("select", node.emitKey);
}

function onTreeKey(event: KeyboardEvent) {
  roving.onTreeKey(event, toggleByKey, selectByKey);
}
</script>

<template>
  <div class="g-tree">
    <div v-if="showControls" class="g-tree__toggle">
      <Button family="secondary" size="s" icon="expand" @click="emit('expand-all')">Раскрыть все</Button>
      <Button family="secondary" size="s" icon="collapse" @click="emit('collapse-all')">Свернуть все</Button>
    </div>

    <div role="tree" tabindex="-1" @keydown="onTreeKey">
    <template v-if="groups">
      <div
        v-for="(group, gIdx) in groups"
        :key="group.id ?? group.label"
        class="g-tree__group"
      >
        <div
          class="g-tree__row g-tree__row--group"
          :data-disabled="group.disabled ? '' : undefined"
          :data-open="group.open ? 'true' : 'false'"
        >
          <span
            class="g-tree__guide g-tree__guide--group"
            :data-type="gIdx === groups.length - 1 ? 'last' : 'branch'"
            aria-hidden="true"
          />
          <span class="g-tree__expander-wrap">
            <button
              :ref="(el) => roving.setEl(groupNodeKey(gIdx, group), el)"
              class="g-tree__expander"
              type="button"
              role="treeitem"
              :tabindex="roving.tabindex(groupNodeKey(gIdx, group))"
              :disabled="group.disabled"
              :data-preview="group.expanderPreview"
              :aria-expanded="group.open ? 'true' : 'false'"
              aria-selected="false"
              aria-level="1"
              :aria-labelledby="labelDomId(gIdx)"
              :aria-owns="group.open && group.items.length ? itemsDomId(gIdx) : undefined"
              @click="toggleGroup(group)"
            >
              <Icon :name="group.open ? 'minus' : 'add'" />
            </button>
            <span v-if="group.open" class="g-tree__stem" aria-hidden="true" />
          </span>
          <span class="g-tree__body">
            <Icon class="g-tree__icon" name="group" />
            <span :id="labelDomId(gIdx)" class="g-tree__label g-text-display-s">{{ group.label }}</span>
          </span>
        </div>

        <div
          v-if="group.open && group.items.length"
          :id="itemsDomId(gIdx)"
          class="g-tree__items"
          role="group"
        >
          <button
            v-for="(leaf, lIdx) in group.items"
            :key="leaf.id ?? leaf.label"
            :ref="(el) => roving.setEl(leafNodeKey(gIdx, group, leaf), el)"
            class="g-tree__row g-tree__row--leaf"
            type="button"
            role="treeitem"
            :tabindex="roving.tabindex(leafNodeKey(gIdx, group, leaf))"
            aria-level="2"
            :aria-selected="leaf.state === 'selected' ? 'true' : 'false'"
            :data-state="leaf.state === 'selected' ? 'selected' : undefined"
            :data-preview="leaf.preview"
            @click="emit('select', leaf.id ?? leaf.label)"
          >
            <span
              class="g-tree__guide g-tree__guide--group"
              :data-type="gIdx === groups.length - 1 ? 'empty' : 'through'"
              aria-hidden="true"
            />
            <span
              class="g-tree__guide g-tree__guide--leaf"
              :data-type="lIdx === group.items.length - 1 ? 'last' : 'branch'"
              aria-hidden="true"
            />
            <span class="g-tree__body">
              <Icon class="g-tree__icon" name="elektro" />
              <span class="g-tree__label g-text-body-l">{{ leaf.label }}</span>
            </span>
          </button>
        </div>
      </div>
    </template>

    <template v-else-if="items">
      <!-- :tabindex задан выражением. Плагин признаёт фокус только у литерала. -->
      <!-- eslint-disable-next-line vuejs-accessibility/interactive-supports-focus -->
      <div
        v-for="(item, index) in items"
        :key="item.label"
        :ref="(el) => roving.setEl(flatNodeKey(index, item), el)"
        class="g-tree__row"
        :class="item.role === 'leaf' ? 'g-tree__row--leaf' : 'g-tree__row--group'"
        role="treeitem"
        :aria-selected="item.role === 'leaf' && item.state === 'selected' ? 'true' : 'false'"
        :aria-expanded="item.role === 'leaf' ? undefined : item.open ? 'true' : 'false'"
        :aria-level="(item.depth ?? 0) + 1"
        :tabindex="roving.tabindex(flatNodeKey(index, item))"
        :data-state="item.state === 'selected' ? 'selected' : undefined"
        :data-preview="item.preview"
        :style="{ paddingLeft: (item.depth ?? 0) * 32 + 'px' }"
        @click="item.role === 'leaf' && emit('select', item.label)"
        @keydown.stop="onTreeKey"
      >
        <button
          v-if="item.role !== 'leaf'"
          class="g-tree__expander"
          type="button"
          tabindex="-1"
          @click="emit('toggle', item.label)"
        >
          <Icon :name="item.open ? 'minus' : 'add'" />
        </button>
        <span class="g-tree__body">
          <Icon class="g-tree__icon" :name="item.role === 'leaf' ? 'elektro' : 'group'" />
          <span class="g-tree__label" :class="item.role === 'leaf' ? 'g-text-body-l' : 'g-text-display-s'">{{ item.label }}</span>
        </span>
      </div>
    </template>
    </div>
  </div>
</template>
