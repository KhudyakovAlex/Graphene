<script setup lang="ts">
import Button from "./Button.vue";
import HeaderScreen, { type HeaderTab } from "./HeaderScreen.vue";
import LogoS from "./LogoS.vue";

withDefaults(
  defineProps<{
    width?: 1920 | 1440 | 1280;
    title: string;
    header?: boolean;
    dock?: boolean;
    screenHeader?: "single" | "more" | false;
    slot?: boolean;
    tabs?: HeaderTab[];
    /** Превью на доске: высота от родителя, без min-height: 100vh. */
    inline?: boolean;
  }>(),
  { width: 1920, header: true, dock: true, screenHeader: "single", slot: true, inline: false },
);

defineEmits<{
  closeTab: [id?: string];
  selectTab: [id: string];
  minimize: [];
  maximize: [];
  close: [];
}>();
</script>

<template>
  <div class="g-shell" :class="{ 'g-shell--inline': inline }" :data-width="width">
    <header v-if="header" class="g-shell__header">
      <LogoS class="g-shell__logo" />
      <div class="g-shell__controls">
        <Button family="windows" size="m" icon="minus" aria-label="Свернуть" @click="$emit('minimize')" />
        <Button family="windows" size="m" icon="window" aria-label="Развернуть" @click="$emit('maximize')" />
        <Button family="windows" size="m" icon="close-large" aria-label="Закрыть окно" @click="$emit('close')" />
      </div>
    </header>
    <div class="g-shell__body">
      <aside v-if="dock && $slots.dock" class="g-shell__dock">
        <slot name="dock" />
      </aside>
      <div class="g-shell__plate">
        <HeaderScreen
          v-if="screenHeader"
          :type="screenHeader"
          :title="title"
          :tabs="tabs"
          @close="$emit('closeTab', $event)"
          @select="$emit('selectTab', $event)"
        />
        <main v-if="slot" class="g-shell__slot">
          <h1 class="g-shell__title g-text-display-m">{{ title }}</h1>
          <slot />
        </main>
      </div>
    </div>
  </div>
</template>
