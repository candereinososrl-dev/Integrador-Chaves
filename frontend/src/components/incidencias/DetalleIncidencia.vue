<script setup>
// Modal con el detalle de una incidencia, su historial y las acciones permitidas
import { ref, computed, watch } from 'vue';
import { incidenciasApi } from '@/services/api';
import { useAuthStore } from '@/stores/auth';
import { useNotificacionesStore } from '@/stores/notificaciones';
import { useConfirmacion } from '@/composables/useConfirmacion';
import { ETIQUETA_ESTADO } from '@/utils/constantes';
import { formatearFechaHora } from '@/utils/formato';
import DialogoModal from '@/components/DialogoModal.vue';
import BadgeEstado from '@/components/BadgeEstado.vue';
import BadgePrioridad from '@/components/BadgePrioridad.vue';
import EstadoVacio from '@/components/EstadoVacio.vue';
import IndicadorCarga from '@/components/IndicadorCarga.vue';
import Icono from '@/components/Icono.vue';
import HistorialEstados from './HistorialEstados.vue';
import PanelGestion from './PanelGestion.vue';

const props = defineProps({ incidenciaId: { type: Number, default: null } });
const emit = defineEmits(['cerrar', 'editar', 'cambio']);

const auth = useAuthStore();
const notificaciones = useNotificacionesStore();
const { confirmar } = useConfirmacion();

const incidencia = ref(null);
const historial = ref([]);
const cargando = ref(false);
const error = ref('');
const eliminando = ref(false);

// Reglas de permisos para mostrar u ocultar acciones (el backend también las verifica)
const esPropia = computed(() => incidencia.value?.usuario.id === auth.usuario?.id);
const editable = computed(() => esPropia.value && incidencia.value?.estado === 'pendiente');
const eliminable = computed(() => auth.esAdmin || editable.value);

async function cargar() {
  const id = props.incidenciaId;
  cargando.value = true;
  error.value = '';
  try {
    const [datos, cambios] = await Promise.all([incidenciasApi.obtener(id), incidenciasApi.historial(id)]);
    if (id !== props.incidenciaId) return; // se abrió otra mientras tanto
    incidencia.value = datos;
    historial.value = cambios;
  } catch (e) {
    error.value = e.message;
  } finally {
    cargando.value = false;
  }
}

watch(
  () => props.incidenciaId,
  (id) => {
    incidencia.value = null;
    historial.value = [];
    if (id) cargar();
  },
  { immediate: true },
);

function alActualizar() {
  cargar();
  emit('cambio');
}

async function eliminar() {
  const inc = incidencia.value;
  const aceptado = await confirmar({
    titulo: `¿Eliminar la incidencia #${inc.id}?`,
    mensaje: 'Se eliminará la incidencia y todo su historial. Esta acción no se puede deshacer.',
    textoBoton: 'Eliminar',
    peligro: true,
  });
  if (!aceptado) return;

  eliminando.value = true;
  try {
    await incidenciasApi.eliminar(inc.id);
    notificaciones.exito(`Incidencia #${inc.id} eliminada`);
    emit('cambio');
    emit('cerrar');
  } catch (e) {
    notificaciones.error(e.message);
  } finally {
    eliminando.value = false;
  }
}
</script>

<template>
  <DialogoModal :abierto="incidenciaId !== null" tamanio="ancho" etiquetado-por="detalle-titulo" @cerrar="emit('cerrar')">
    <IndicadorCarga v-if="cargando && !incidencia" texto="Cargando incidencia…" />

    <template v-else-if="error && !incidencia">
      <div class="dialogo-cabecera">
        <h2 id="detalle-titulo">Incidencia #{{ incidenciaId }}</h2>
        <button type="button" class="btn btn-fantasma btn-icono" data-cerrar aria-label="Cerrar"><Icono nombre="cerrar" /></button>
      </div>
      <EstadoVacio titulo="No se pudo cargar la incidencia" :texto="error" />
    </template>

    <template v-else-if="incidencia">
      <div class="dialogo-cabecera">
        <div>
          <span class="muted small">Incidencia #{{ incidencia.id }} · {{ incidencia.categoria.nombre }}</span>
          <h2 id="detalle-titulo">{{ incidencia.titulo }}</h2>
          <div class="detalle-meta">
            <BadgeEstado :estado="incidencia.estado" />
            <span class="badge"><BadgePrioridad :prioridad="incidencia.prioridad" /></span>
          </div>
        </div>
        <button type="button" class="btn btn-fantasma btn-icono" data-cerrar aria-label="Cerrar"><Icono nombre="cerrar" /></button>
      </div>

      <div class="dialogo-cuerpo">
        <div class="detalle">
          <div>
            <h3 class="seccion-titulo">Descripción</h3>
            <div class="detalle-descripcion">{{ incidencia.descripcion }}</div>
            <h3 class="seccion-titulo">Historial de estados</h3>
            <HistorialEstados :historial="historial" />
          </div>

          <aside>
            <dl class="datos-lista">
              <div>
                <dt>Reportada por</dt>
                <dd>
                  {{ incidencia.usuario.nombre }}<br />
                  <span class="muted small">{{ incidencia.usuario.email }}</span>
                </dd>
              </div>
              <div>
                <dt>Asignada a</dt>
                <dd>
                  <template v-if="incidencia.asignado">{{ incidencia.asignado.nombre }}</template>
                  <span v-else class="sin-asignar">Sin asignar</span>
                </dd>
              </div>
              <div>
                <dt>Fecha de creación</dt>
                <dd>{{ formatearFechaHora(incidencia.fecha_creacion) }}</dd>
              </div>
              <div>
                <dt>Última actualización</dt>
                <dd>{{ formatearFechaHora(incidencia.fecha_actualizacion) }}</dd>
              </div>
            </dl>

            <PanelGestion v-if="auth.esAdmin" :incidencia="incidencia" style="margin-top: 20px" @actualizada="alActualizar" />

            <p v-else-if="!editable" class="alerta alerta-info small" style="margin-top: 20px">
              Esta incidencia está <strong>{{ ETIQUETA_ESTADO[incidencia.estado].toLowerCase() }}</strong>: solo podés modificar
              incidencias pendientes.
            </p>
          </aside>
        </div>
      </div>

      <div v-if="eliminable" class="dialogo-pie">
        <button type="button" class="btn btn-peligro-suave izquierda" :class="{ cargando: eliminando }" :disabled="eliminando" @click="eliminar">
          <Icono nombre="eliminar" /> Eliminar
        </button>
        <button v-if="editable" type="button" class="btn btn-secundario" @click="emit('editar', incidencia)">
          <Icono nombre="editar" /> Editar
        </button>
      </div>
    </template>
  </DialogoModal>
</template>
