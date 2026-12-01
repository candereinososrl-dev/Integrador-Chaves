<script setup>
import { computed } from 'vue';
import { formatearNumero } from '@/utils/formato';

const props = defineProps({
  etiqueta: { type: String, required: true },
  valor: { type: [Number, String], required: true },
  unidad: { type: String, default: '' },
  estado: { type: String, default: '' }, // muestra un punto con el color del estado
});
const valorMostrado = computed(() => (typeof props.valor === 'number' ? formatearNumero(props.valor) : props.valor));
</script>

<template>
  <div class="tarjeta kpi">
    <div class="etiqueta-kpi">
      <span v-if="estado" class="punto" :style="{ background: `var(--estado-${estado})` }"></span>
      {{ etiqueta }}
    </div>
    <div class="valor">
      {{ valorMostrado }}<small v-if="unidad">{{ unidad }}</small>
    </div>
  </div>
</template>
