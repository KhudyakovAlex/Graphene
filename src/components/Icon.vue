<script setup lang="ts">
import { iconPaths, iconViewBox, type IconName } from "./icons";

defineProps<{ name: IconName }>();
</script>

<template>
  <svg
    class="g-icon"
    :viewBox="iconViewBox[name] ?? '0 0 24 24'"
    aria-hidden="true"
  >
    <path
      v-if="name === 'spinner'"
      d="M8 3C8.66304 3 9.30085 3.12687 9.91342 3.3806C10.526 3.63434 11.0667 3.99563 11.5355 4.46447C12.0044 4.93331 12.3657 5.47401 12.6194 6.08658C12.8731 6.69915 13 7.33696 13 8C13 8.66304 12.8731 9.30085 12.6194 9.91342C12.3657 10.526 12.0044 11.0667 11.5355 11.5355C11.0667 12.0044 10.526 12.3657 9.91342 12.6194C9.30085 12.8731 8.66304 13 8 13C7.33696 13 6.69915 12.8731 6.08658 12.6194C5.47401 12.3657 4.93331 12.0044 4.46447 11.5355C3.99562 11.0667 3.63434 10.526 3.3806 9.91342C3.12687 9.30085 3 8.66304 3 8"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    />
    <path v-else :d="iconPaths[name]" fill="currentColor" />
  </svg>
</template>
