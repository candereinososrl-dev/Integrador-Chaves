<script setup>
// Panel exclusivo de administradores: cambiar estado, prioridad y asignación
import { ref, reactive, watch } from 'vue';
import { incidenciasApi } from '@/services/api';
import { useAuthStore } from '@/stores/auth';
import { useCatalogosStore } from '@/stores/catalogos';
import { useNotificacionesStore } from '@/stores/notificaciones';
import { ESTADOS, PRIORIDADES, ETIQUETA_ESTADO, ETIQUETA_PRIORIDAD, REGLAS } from '@/utils/constantes';
import { validar } from '@/utils/validaciones';

const props = defineProps({ incidencia: { type: Object, required: true } });
const emit = defineEmits(['actualizada']);

const auth = useAuthStore();
const catalogos = useCatalogosStore();
const notificaciones = useNotificacionesStore();

const valores = reactive({ estado: '', comentario: '', prioridad: '', asignado: '' });
const errores = reactive({ estado: '', prioridad: '', asignado: '' });
const enviando = ref(''); // qué formulario se está enviando

// Cuando cambia la incidencia (por ejemplo, después de guardar) se actualizan los controles
watch(
  () => props.incidencia,
  (inc) => {
    Object.assign(valores, {
      estado: inc.estado,
      comentario: '',
      prioridad: inc.prioridad,
      asignado: inc.asignado ? String(inc.asignado.id) : '',
    });
    Object.assign(errores, { estado: '', prioridad: '', asignado: '' });
  },
  { immediate: true },
);

async function ejecutar(tipo, validacion, accion, mensajeExito) {
  Object.assign(errores, { estado: '', prioridad: '', asignado: '' });
  if (validacion) {
    errores[tipo] = validacion;
    return;
  }
  enviando.value = tipo;
  try {
    await accion();
    notificaciones.exito(mensajeExito);
    emit('actualizada');
  } catch (error) {
    if (error.detalles?.length) errores[tipo] = error.detalles.map((d) => d.mensaje).join('. ');
    else notificaciones.error(error.message);
  } finally {
    enviando.value = '';
  }
}

function cambiarEstado() {
  const { id, estado } = props.incidencia;
  const validacion =
    valores.estado === estado
      ? 'Seleccioná un estado distinto al actual'
      : validar.longitud(valores.comentario, REGLAS.comentario, 'El comentario');
  ejecutar(
    'estado',
    validacion,
    () => incidenciasApi.cambiarEstado(id, valores.estado, valores.comentario.trim() || undefined),
    `Estado cambiado a "${ETIQUETA_ESTADO[valores.estado]}"`,
  );
}

function cambiarPrioridad() {
  const { id, prioridad } = props.incidencia;
  ejecutar(
    'prioridad',
    valores.prioridad === prioridad ? 'La prioridad seleccionada es la actual' : null,
    () => incidenciasApi.cambiarPrioridad(id, valores.prioridad),
    `Prioridad cambiada a "${ETIQUETA_PRIORIDAD[valores.prioridad]}"`,
  );
}

function asignar() {
  const { id, asignado } = props.incidencia;
  const nuevo = valores.asignado ? Number(valores.asignado) : null;
  ejecutar(
    'asignado',
    nuevo === (asignado?.id ?? null) ? 'La incidencia ya tiene esa asignación' : null,
    () => incidenciasApi.asignar(id, nuevo),
    nuevo ? 'Incidencia asignada correctamente' : 'Se quitó la asignación',
  );
}
</script>

<template>
  <div class="panel-gestion">
    <h3>Gestión de la incidencia</h3>

    <form class="campo" :class="{ 'con-error': errores.estado }" novalidate @submit.prevent="cambiarEstado">
      <label for="gestion-estado">Estado</label>
      <select id="gestion-estado" v-model="valores.estado" class="select">
        <option v-for="e in ESTADOS" :key="e" :value="e">{{ ETIQUETA_ESTADO[e] }}</option>
      </select>
      <input
        v-model="valores.comentario"
        class="input"
        :maxlength="REGLAS.comentario.max"
        placeholder="Comentario del cambio (opcional)"
        aria-label="Comentario del cambio de estado"
      />
      <span class="error-campo" role="alert">{{ errores.estado }}</span>
      <button class="btn btn-primario btn-sm" :class="{ cargando: enviando === 'estado' }" type="submit" :disabled="!!enviando">
        Cambiar estado
      </button>
    </form>

    <form class="campo" :class="{ 'con-error': errores.prioridad }" novalidate @submit.prevent="cambiarPrioridad">
      <label for="gestion-prioridad">Prioridad</label>
      <div class="control-en-linea">
        <select id="gestion-prioridad" v-model="valores.prioridad" class="select">
          <option v-for="p in PRIORIDADES" :key="p" :value="p">{{ ETIQUETA_PRIORIDAD[p] }}</option>
        </select>
        <button class="btn btn-secundario btn-sm" :class="{ cargando: enviando === 'prioridad' }" type="submit" :disabled="!!enviando">
          Guardar
        </button>
      </div>
      <span class="error-campo" role="alert">{{ errores.prioridad }}</span>
    </form>

    <form class="campo" :class="{ 'con-error': errores.asignado }" novalidate @submit.prevent="asignar">
      <label for="gestion-asignado">Asignar a</label>
      <div class="control-en-linea">
        <select id="gestion-asignado" v-model="valores.asignado" class="select">
          <option value="">Sin asignar</option>
          <option v-for="t in catalogos.administradores" :key="t.id" :value="String(t.id)">
            {{ t.nombre }}{{ t.id === auth.usuario?.id ? ' (yo)' : '' }}
          </option>
        </select>
        <button class="btn btn-secundario btn-sm" :class="{ cargando: enviando === 'asignado' }" type="submit" :disabled="!!enviando">
          Asignar
        </button>
      </div>
      <span class="error-campo" role="alert">{{ errores.asignado }}</span>
    </form>
  </div>
</template>
