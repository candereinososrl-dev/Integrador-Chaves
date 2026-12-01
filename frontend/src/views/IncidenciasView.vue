<script setup>
// Vista principal: listado de incidencias con búsqueda, filtros, paginación, alta, edición y detalle
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { incidenciasApi } from '@/services/api';
import { useAuthStore } from '@/stores/auth';
import { useCatalogosStore } from '@/stores/catalogos';
import { useNotificacionesStore } from '@/stores/notificaciones';
import { POR_PAGINA } from '@/utils/constantes';
import { debounce } from '@/utils/formato';
import Icono from '@/components/Icono.vue';
import EstadoVacio from '@/components/EstadoVacio.vue';
import IndicadorCarga from '@/components/IndicadorCarga.vue';
import FiltrosIncidencias from '@/components/incidencias/FiltrosIncidencias.vue';
import TablaIncidencias from '@/components/incidencias/TablaIncidencias.vue';
import PaginacionLista from '@/components/incidencias/PaginacionLista.vue';
import FormularioIncidencia from '@/components/incidencias/FormularioIncidencia.vue';
import DetalleIncidencia from '@/components/incidencias/DetalleIncidencia.vue';

const auth = useAuthStore();
const catalogos = useCatalogosStore();
const notificaciones = useNotificacionesStore();

const FILTROS_INICIALES = { busqueda: '', categoria: '', prioridad: '', estado: '', asignado: '', orden: 'recientes' };
const filtros = reactive({ ...FILTROS_INICIALES });

const incidencias = ref([]);
const paginacion = ref(null);
const pagina = ref(1);
const cargando = ref(false);
const error = ref('');
let numeroPeticion = 0; // permite descartar respuestas viejas si se filtra rápido

const formularioAbierto = ref(false);
const incidenciaEditando = ref(null);
const detalleId = ref(null);

const hayFiltros = computed(() =>
  Boolean(filtros.busqueda.trim() || filtros.categoria || filtros.prioridad || filtros.estado || filtros.asignado),
);

const resumen = computed(() => {
  const p = paginacion.value;
  if (!p) return '';
  if (p.total === 0) return 'Sin resultados';
  const desde = (p.pagina - 1) * p.limite + 1;
  const hasta = desde + incidencias.value.length - 1;
  return `Mostrando ${desde}–${hasta} de ${p.total} incidencia${p.total === 1 ? '' : 's'}`;
});

async function cargar() {
  const numero = ++numeroPeticion;
  cargando.value = true;
  try {
    const respuesta = await incidenciasApi.listar({ ...filtros, pagina: pagina.value, limite: POR_PAGINA });
    if (numero !== numeroPeticion) return;
    // Si se eliminó el último elemento de una página, volver a la anterior
    if (!respuesta.datos.length && pagina.value > 1) {
      pagina.value = respuesta.paginacion.totalPaginas;
      return cargar();
    }
    incidencias.value = respuesta.datos;
    paginacion.value = respuesta.paginacion;
    error.value = '';
  } catch (e) {
    if (numero === numeroPeticion) error.value = e.message;
  } finally {
    if (numero === numeroPeticion) cargando.value = false;
  }
}

function recargarDesdeInicio() {
  pagina.value = 1;
  cargar();
}

// La búsqueda espera a que el usuario deje de escribir; los selectores filtran al instante
watch(() => filtros.busqueda, debounce(recargarDesdeInicio, 350));
watch(() => [filtros.categoria, filtros.prioridad, filtros.estado, filtros.asignado, filtros.orden], recargarDesdeInicio);

function limpiarFiltros() {
  Object.assign(filtros, FILTROS_INICIALES);
}

function cambiarPagina(nueva) {
  pagina.value = nueva;
  cargar();
}

function nuevaIncidencia() {
  incidenciaEditando.value = null;
  formularioAbierto.value = true;
}

function editarIncidencia(incidencia) {
  detalleId.value = null;
  incidenciaEditando.value = incidencia;
  formularioAbierto.value = true;
}

function alGuardar(incidencia, fueEdicion) {
  formularioAbierto.value = false;
  cargar();
  if (fueEdicion) detalleId.value = incidencia.id; // volver al detalle
}

onMounted(async () => {
  cargar();
  try {
    await catalogos.asegurar({ conAdministradores: auth.esAdmin });
  } catch (e) {
    notificaciones.error(e.message);
  }
});
</script>

<template>
  <section>
    <div class="encabezado-vista">
      <div>
        <h1>{{ auth.esAdmin ? 'Todas las incidencias' : 'Mis incidencias' }}</h1>
        <p>
          {{
            auth.esAdmin
              ? 'Consultá, asigná y resolvé las incidencias reportadas por los empleados.'
              : 'Reportá problemas informáticos y seguí su estado. Podés editar o eliminar las que sigan pendientes.'
          }}
        </p>
      </div>
      <button class="btn btn-primario" type="button" @click="nuevaIncidencia"><Icono nombre="mas" :grosor="2.2" /> Nueva incidencia</button>
    </div>

    <div class="tarjeta">
      <FiltrosIncidencias v-model="filtros" />

      <div class="resumen-filtros">
        <span aria-live="polite">{{ resumen }}</span>
        <button v-if="hayFiltros" type="button" class="btn btn-fantasma btn-sm" @click="limpiarFiltros">Limpiar filtros</button>
      </div>

      <IndicadorCarga v-if="cargando && !paginacion" texto="Cargando incidencias…" />

      <EstadoVacio v-else-if="error" titulo="No se pudieron cargar las incidencias" :texto="error">
        <button class="btn btn-secundario" type="button" @click="cargar">Reintentar</button>
      </EstadoVacio>

      <template v-else-if="paginacion">
        <div :style="{ opacity: cargando ? 0.6 : 1 }" :aria-busy="cargando">
          <TablaIncidencias v-if="incidencias.length" :incidencias="incidencias" :mostrar-gestion="auth.esAdmin" @abrir="detalleId = $event" />

          <EstadoVacio v-else-if="hayFiltros" titulo="No hay incidencias que coincidan" texto="Probá con otros filtros o términos de búsqueda." />
          <EstadoVacio v-else-if="auth.esAdmin" titulo="Todavía no hay incidencias" texto="Cuando los empleados reporten problemas, aparecerán acá." />
          <EstadoVacio
            v-else
            titulo="Todavía no reportaste incidencias"
            texto="Cuando tengas un problema informático, registralo con el botón “Nueva incidencia”."
          >
            <button class="btn btn-primario" type="button" @click="nuevaIncidencia"><Icono nombre="mas" /> Nueva incidencia</button>
          </EstadoVacio>
        </div>
        <PaginacionLista :paginacion="paginacion" @cambiar="cambiarPagina" />
      </template>
    </div>

    <FormularioIncidencia
      :abierto="formularioAbierto"
      :incidencia="incidenciaEditando"
      @cerrar="formularioAbierto = false"
      @guardada="alGuardar"
    />
    <DetalleIncidencia :incidencia-id="detalleId" @cerrar="detalleId = null" @editar="editarIncidencia" @cambio="cargar" />
  </section>
</template>
