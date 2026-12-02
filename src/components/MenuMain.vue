<script setup lang="ts">
import Divider from "./Divider.vue";
import MenuClock from "./MenuClock.vue";
import MenuGroup from "./MenuGroup.vue";
import MenuLayouts from "./MenuLayouts.vue";
import MenuNavItem from "./MenuNavItem.vue";
import MenuPanels from "./MenuPanels.vue";
import MenuUser from "./MenuUser.vue";
import MenuVersion from "./MenuVersion.vue";
import type { IconName } from "./icons";

export type MenuNavEntry = {
  id: string;
  label: string;
  icon?: IconName;
  state?: "disabled";
  /** Текущий экран дока. Родитель держит его сам: клик только шлёт select. */
  current?: boolean;
  preview?: "default" | "hover" | "focus" | "pressed";
};

withDefaults(
  defineProps<{
    userLabel?: string;
    userName?: string;
    time?: string;
    seconds?: string;
    date?: string;
    zone?: string;
    panelsTitle?: string;
    density?: "expanded" | "collapsed";
    groups?: Array<{ title: string; heading?: boolean; items: MenuNavEntry[] }>;
    layoutsTitle?: string;
    currentLayout?: string;
    extraLayout?: string;
    product?: string;
    build?: string;
  }>(),
  {
    userLabel: "Пользователь",
    userName: "adminin",
    time: "11:29",
    seconds: ":05",
    date: "24.09.2026, Четверг",
    zone: "Саратов — UTC+4",
    panelsTitle: "Панели",
    density: "expanded",
    layoutsTitle: "Расклады",
    currentLayout: "Диспетчер",
    extraLayout: "Раскладка 1",
    product: "Упрдор 1.7",
    build: "Доминион 2.1.12",
  },
);
const emit = defineEmits<{
  "update:density": ["expanded" | "collapsed"];
  select: [id: string];
  "select-layout": ["current" | "extra"];
  add: [];
  "sign-out": [];
}>();
</script>

<template>
  <aside class="g-dock">
    <MenuUser :label="userLabel" :name="userName" @sign-out="emit('sign-out')" />
    <MenuClock :time="time" :seconds="seconds" :date="date" :zone="zone" />
    <Divider decorative />
    <MenuPanels :title="panelsTitle" :density="density" @update:density="emit('update:density', $event)">
      <MenuGroup
        v-for="group in groups ?? []"
        :key="group.title"
        :title="group.title"
        :heading="group.heading !== false"
        :density="density"
      >
        <MenuNavItem
          v-for="item in group.items"
          :key="item.id"
          :label="item.label"
          :icon="item.icon"
          :density="density"
          :state="item.state"
          :current="item.current"
          :preview="item.preview"
          @click="emit('select', item.id)"
        />
      </MenuGroup>
    </MenuPanels>
    <Divider decorative />
    <MenuLayouts
      :title="layoutsTitle"
      :current="currentLayout"
      :extra="extraLayout"
      @select="emit('select-layout', $event)"
      @add="emit('add')"
    />
    <div class="g-dock__spacer" />
    <MenuVersion :product="product" :build="build" />
  </aside>
</template>
