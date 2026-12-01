<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    href?: string;
    size?: "s" | "m" | "l";
    state?: "disabled";
    preview?: "default" | "hover" | "focus" | "pressed";
  }>(),
  { size: "m", href: "#" },
);

function onClick(event: MouseEvent) {
  if (props.state === "disabled") event.preventDefault();
}
</script>

<template>
  <a
    class="g-link g-text-body-l"
    :href="href"
    :data-size="size"
    :data-state="state"
    :data-preview="preview"
    :aria-disabled="state === 'disabled' ? 'true' : undefined"
    :tabindex="state === 'disabled' ? -1 : undefined"
    @click="onClick"
  >
    <slot>Link</slot>
  </a>
</template>
