<script setup>
import { formatearFechaHora, fechaRelativa } from '@/utils/formato';
import BadgeEstado from '@/components/BadgeEstado.vue';
import BadgePrioridad from '@/components/BadgePrioridad.vue';
import Icono from '@/components/Icono.vue';

defineProps({
  incidencias: { type: Array, required: true },
  mostrarGestion: { type: Boolean, default: false }, // columnas extra para administradores
});
const emit = defineEmits(['abrir']);
</script>

<template>
  <div class="tabla-contenedor">
    <table class="tabla tabla-responsive">
      <thead>
        <tr>
          <th scope="col">N°</th>
          <th scope="col">Incidencia</th>
          <th scope="col">Prioridad</th>
          <th scope="col">Estado</th>
          <template v-if="mostrarGestion">
            <th scope="col">Reportada por</th>
            <th scope="col">Asignada a</th>
          </template>
          <th scope="col">Fecha</th>
          <th scope="col"><span class="sr-only">Ver</span></th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="inc in incidencias"
          :key="inc.id"
          :data-id="inc.id"
          class="fila-clic"
          tabindex="0"
          :aria-label="`Ver incidencia ${inc.id}: ${inc.titulo}`"
          @click="emit('abrir', inc.id)"
          @keydown.enter.prevent="emit('abrir', inc.id)"
          @keydown.space.prevent="emit('abrir', inc.id)"
        >
          <td class="celda-id" data-etiqueta="N°">#{{ inc.id }}</td>
          <td class="celda-titulo">
            <strong>{{ inc.titulo }}</strong>
            <span>{{ inc.categoria.nombre }}</span>
          </td>
          <td data-etiqueta="Prioridad"><BadgePrioridad :prioridad="inc.prioridad" /></td>
          <td data-etiqueta="Estado"><BadgeEstado :estado="inc.estado" /></td>
          <template v-if="mostrarGestion">
            <td data-etiqueta="Reportada por">{{ inc.usuario.nombre }}</td>
            <td data-etiqueta="Asignada a">
              <template v-if="inc.asignado">{{ inc.asignado.nombre }}</template>
              <span v-else class="sin-asignar">Sin asignar</span>
            </td>
          </template>
          <td class="celda-fecha" data-etiqueta="Fecha" :title="fechaRelativa(inc.fecha_creacion)">
            {{ formatearFechaHora(inc.fecha_creacion) }}
          </td>
          <td class="celda-accion"><Icono nombre="flechaDer" /></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
