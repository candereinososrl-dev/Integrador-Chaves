<script setup>
// Tabla cruzada estado × prioridad con sombreado secuencial (más intenso = más incidencias)
import { computed } from 'vue';
import { ESTADOS, PRIORIDADES, ETIQUETA_ESTADO, ETIQUETA_PRIORIDAD } from '@/utils/constantes';
import { formatearNumero, plural } from '@/utils/formato';
import BadgeEstado from '@/components/BadgeEstado.vue';

const props = defineProps({ estadisticas: { type: Object, required: true } });

const maximo = computed(() => {
  const matriz = props.estadisticas.porEstadoYPrioridad;
  return Math.max(1, ...ESTADOS.flatMap((e) => PRIORIDADES.map((p) => matriz[e][p])));
});

const nivel = (valor) => (valor === 0 ? 0 : Math.max(1, Math.round((valor / maximo.value) * 6)));
const descripcion = (e, p, valor) => `${ETIQUETA_ESTADO[e]} · ${ETIQUETA_PRIORIDAD[p]}: ${plural(valor, 'incidencia', 'incidencias')}`;
</script>

<template>
  <table class="tabla-calor">
    <thead>
      <tr>
        <th scope="col"><span class="sr-only">Estado</span></th>
        <th v-for="p in PRIORIDADES" :key="p" scope="col">{{ ETIQUETA_PRIORIDAD[p] }}</th>
        <th scope="col">Total</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="e in ESTADOS" :key="e">
        <th scope="row"><BadgeEstado :estado="e" /></th>
        <td
          v-for="p in PRIORIDADES"
          :key="p"
          v-tooltip="descripcion(e, p, estadisticas.porEstadoYPrioridad[e][p])"
          :class="`calor-${nivel(estadisticas.porEstadoYPrioridad[e][p])}`"
        >
          {{ formatearNumero(estadisticas.porEstadoYPrioridad[e][p]) }}
        </td>
        <td class="total">{{ formatearNumero(estadisticas.porEstado[e]) }}</td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <th scope="row">Total</th>
        <td v-for="p in PRIORIDADES" :key="p" class="total">{{ formatearNumero(estadisticas.porPrioridad[p]) }}</td>
        <td class="total">{{ formatearNumero(estadisticas.total) }}</td>
      </tr>
    </tfoot>
  </table>
</template>
