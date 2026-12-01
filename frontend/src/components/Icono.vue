<script setup>
import { iconos } from '@/utils/iconos';

defineProps({
  nombre: { type: String, required: true },
  grosor: { type: [Number, String], default: 2 },
});
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="grosor"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path v-for="(trazo, i) in iconos[nombre]" :key="i" :d="trazo" />
  </svg>
</template>
