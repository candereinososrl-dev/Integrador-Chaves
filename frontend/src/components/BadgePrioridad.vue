<script setup>
import { computed } from 'vue';
import { PRIORIDADES, ETIQUETA_PRIORIDAD } from '@/utils/constantes';

const props = defineProps({ prioridad: { type: String, required: true } });
const nivel = computed(() => PRIORIDADES.indexOf(props.prioridad) + 1);
</script>

<template>
  <span class="prioridad" :class="`prioridad-${prioridad}`">
    <span class="barras" aria-hidden="true">
      <i v-for="n in 4" :key="n" :class="{ on: n <= nivel }"></i>
    </span>
    {{ ETIQUETA_PRIORIDAD[prioridad] ?? prioridad }}
  </span>
</template>
