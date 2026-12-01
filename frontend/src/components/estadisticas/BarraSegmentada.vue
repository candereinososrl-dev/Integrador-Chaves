<script setup>
// Una barra dividida en partes proporcionales (una por estado) con su leyenda
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { ESTADOS, ETIQUETA_ESTADO } from '@/utils/constantes';
import { formatearNumero, plural, porcentaje } from '@/utils/formato';

const props = defineProps({
  porEstado: { type: Object, required: true },
  total: { type: Number, required: true },
});

const contenedor = ref(null);
const etiquetasOcultas = ref([]);

const segmentos = computed(() =>
  ESTADOS.filter((e) => props.porEstado[e] > 0).map((e) => {
    const pct = porcentaje(props.porEstado[e], props.total);
    return {
      estado: e,
      cantidad: props.porEstado[e],
      pct,
      descripcion: `${ETIQUETA_ESTADO[e]}: ${plural(props.porEstado[e], 'incidencia', 'incidencias')} (${formatearNumero(pct)}%)`,
    };
  }),
);

// Oculta el porcentaje dentro de un segmento si no entra completo
function ajustarEtiquetas() {
  if (!contenedor.value) return;
  etiquetasOcultas.value = [...contenedor.value.querySelectorAll('.segmento')]
    .filter((seg) => seg.querySelector('span').offsetWidth + 16 > seg.clientWidth)
    .map((seg) => seg.dataset.estado);
}

let observador;
onMounted(() => {
  observador = new ResizeObserver(ajustarEtiquetas);
  observador.observe(contenedor.value);
  ajustarEtiquetas();
});
onBeforeUnmount(() => observador?.disconnect());
watch(segmentos, () => nextTick(ajustarEtiquetas));
</script>

<template>
  <div ref="contenedor" class="barra-segmentada">
    <div
      v-for="s in segmentos"
      :key="s.estado"
      v-tooltip="s.descripcion"
      class="segmento"
      :class="s.estado"
      :data-estado="s.estado"
      :style="{ flex: `${s.cantidad} 1 0` }"
      tabindex="0"
      role="img"
      :aria-label="s.descripcion"
    >
      <span :style="{ visibility: etiquetasOcultas.includes(s.estado) ? 'hidden' : 'visible' }">{{ formatearNumero(s.pct) }}%</span>
    </div>
  </div>
  <ul class="leyenda">
    <li v-for="e in ESTADOS" :key="e">
      <span class="muestra" :style="{ background: `var(--estado-${e})` }"></span>
      {{ ETIQUETA_ESTADO[e] }} <strong>{{ formatearNumero(porEstado[e]) }}</strong>
    </li>
  </ul>
</template>
