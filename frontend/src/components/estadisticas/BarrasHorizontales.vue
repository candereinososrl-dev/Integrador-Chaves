<script setup>
// Gráfico de barras horizontales de una sola serie (cantidades por categoría o prioridad)
import { computed } from 'vue';
import { formatearNumero, plural, porcentaje } from '@/utils/formato';

const props = defineProps({
  items: { type: Array, required: true }, // [{ nombre, cantidad }]
  total: { type: Number, required: true },
});

const maximo = computed(() => Math.max(1, ...props.items.map((i) => i.cantidad)));

const barras = computed(() =>
  props.items.map((item) => ({
    ...item,
    // 88% como máximo para dejar lugar al número al final de la barra
    ancho: `${(item.cantidad / maximo.value) * 88}%`,
    descripcion: `${item.nombre}: ${plural(item.cantidad, 'incidencia', 'incidencias')} (${formatearNumero(porcentaje(item.cantidad, props.total))}%)`,
  })),
);
</script>

<template>
  <div class="barras-h">
    <template v-for="b in barras" :key="b.nombre">
      <span class="nombre">{{ b.nombre }}</span>
      <div class="pista">
        <div
          v-if="b.cantidad > 0"
          v-tooltip="b.descripcion"
          class="barra"
          :style="{ width: b.ancho }"
          tabindex="0"
          role="img"
          :aria-label="b.descripcion"
        ></div>
        <span class="valor">{{ formatearNumero(b.cantidad) }}</span>
      </div>
    </template>
  </div>
</template>
