<script setup>
import { ETIQUETA_ROL } from '@/utils/constantes';
import { formatearFechaHora } from '@/utils/formato';
import BadgeEstado from '@/components/BadgeEstado.vue';

defineProps({ historial: { type: Array, required: true } });
</script>

<template>
  <ol class="historial">
    <li v-for="cambio in historial" :key="cambio.id">
      <span class="marcador" :class="cambio.estado_nuevo"></span>
      <div class="historial-cambio">
        <template v-if="cambio.estado_anterior">
          <BadgeEstado :estado="cambio.estado_anterior" />
          <span class="flecha" aria-label="pasó a">→</span>
          <BadgeEstado :estado="cambio.estado_nuevo" />
        </template>
        <template v-else>Creada como <BadgeEstado :estado="cambio.estado_nuevo" /></template>
      </div>
      <div class="historial-info">
        {{ cambio.usuario.nombre }} ({{ ETIQUETA_ROL[cambio.usuario.rol] }}) ·
        <time :datetime="cambio.fecha">{{ formatearFechaHora(cambio.fecha) }}</time>
      </div>
      <div v-if="cambio.comentario && cambio.estado_anterior" class="historial-comentario">“{{ cambio.comentario }}”</div>
    </li>
  </ol>
</template>
