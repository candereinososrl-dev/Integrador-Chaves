<script setup>
// Modal para registrar una incidencia nueva o editar una existente
import { ref, reactive, computed, watch } from 'vue';
import { incidenciasApi } from '@/services/api';
import { useCatalogosStore } from '@/stores/catalogos';
import { useNotificacionesStore } from '@/stores/notificaciones';
import { PRIORIDADES, ETIQUETA_PRIORIDAD, REGLAS } from '@/utils/constantes';
import { validar, soloErrores } from '@/utils/validaciones';
import { asignarErrores, aplicarErrorApi, limpiarErrores, enfocarPrimerError } from '@/utils/formularios';
import DialogoModal from '@/components/DialogoModal.vue';
import CampoFormulario from '@/components/CampoFormulario.vue';
import Icono from '@/components/Icono.vue';

const props = defineProps({
  abierto: { type: Boolean, default: false },
  incidencia: { type: Object, default: null }, // null = alta, objeto = edición
});
const emit = defineEmits(['cerrar', 'guardada']);

const catalogos = useCatalogosStore();
const notificaciones = useNotificacionesStore();

const formulario = ref(null);
const datos = reactive({ titulo: '', descripcion: '', categoria_id: '', prioridad: 'media' });
const errores = reactive({});
const errorGeneral = ref('');
const guardando = ref(false);
const esEdicion = computed(() => Boolean(props.incidencia));

// Cada vez que se abre, se cargan los datos (vacíos o los de la incidencia a editar)
watch(
  () => props.abierto,
  (abierto) => {
    if (!abierto) return;
    const inc = props.incidencia;
    Object.assign(datos, {
      titulo: inc?.titulo ?? '',
      descripcion: inc?.descripcion ?? '',
      categoria_id: inc ? String(inc.categoria.id) : '',
      prioridad: inc?.prioridad ?? 'media',
    });
    limpiarErrores(errores);
    errorGeneral.value = '';
  },
  { immediate: true },
);

async function guardar() {
  errorGeneral.value = '';
  const encontrados = soloErrores({
    titulo: validar.longitud(datos.titulo, REGLAS.titulo, 'El título'),
    descripcion: validar.longitud(datos.descripcion, REGLAS.descripcion, 'La descripción'),
    categoria_id: validar.requerido(datos.categoria_id, 'Seleccioná una categoría'),
    prioridad: PRIORIDADES.includes(datos.prioridad) ? null : 'Seleccioná una prioridad',
  });
  asignarErrores(errores, encontrados);
  if (Object.keys(encontrados).length) return enfocarPrimerError(formulario.value);

  const cuerpo = {
    titulo: datos.titulo.trim(),
    descripcion: datos.descripcion.trim(),
    categoria_id: Number(datos.categoria_id),
    prioridad: datos.prioridad,
  };

  guardando.value = true;
  try {
    const resultado = esEdicion.value
      ? await incidenciasApi.actualizar(props.incidencia.id, cuerpo)
      : await incidenciasApi.crear(cuerpo);
    notificaciones.exito(esEdicion.value ? 'Incidencia actualizada correctamente' : `Incidencia #${resultado.id} registrada correctamente`);
    emit('guardada', resultado, esEdicion.value);
  } catch (error) {
    errorGeneral.value = aplicarErrorApi(error, errores, ['titulo', 'descripcion', 'categoria_id', 'prioridad']);
    enfocarPrimerError(formulario.value);
  } finally {
    guardando.value = false;
  }
}
</script>

<template>
  <DialogoModal :abierto="abierto" etiquetado-por="form-incidencia-titulo" @cerrar="emit('cerrar')">
    <form ref="formulario" novalidate @submit.prevent="guardar">
      <div class="dialogo-cabecera">
        <h2 id="form-incidencia-titulo">{{ esEdicion ? `Editar incidencia #${incidencia.id}` : 'Nueva incidencia' }}</h2>
        <button type="button" class="btn btn-fantasma btn-icono" data-cerrar aria-label="Cerrar"><Icono nombre="cerrar" /></button>
      </div>

      <div class="dialogo-cuerpo">
        <div v-if="errorGeneral" class="alerta alerta-error" role="alert">{{ errorGeneral }}</div>

        <CampoFormulario id="inc-titulo" etiqueta="Título" :error="errores.titulo" :contador="`${datos.titulo.length}/${REGLAS.titulo.max}`">
          <input
            id="inc-titulo"
            v-model="datos.titulo"
            class="input"
            :maxlength="REGLAS.titulo.max"
            placeholder="Ej: La impresora no imprime"
            autofocus
            :aria-invalid="!!errores.titulo"
          />
        </CampoFormulario>

        <CampoFormulario
          id="inc-descripcion"
          etiqueta="Descripción"
          :error="errores.descripcion"
          :contador="`${datos.descripcion.length}/${REGLAS.descripcion.max}`"
        >
          <textarea
            id="inc-descripcion"
            v-model="datos.descripcion"
            class="textarea"
            :maxlength="REGLAS.descripcion.max"
            placeholder="Contá qué pasó, desde cuándo y qué intentaste hacer"
            :aria-invalid="!!errores.descripcion"
          ></textarea>
        </CampoFormulario>

        <div class="fila-campos">
          <CampoFormulario id="inc-categoria" etiqueta="Categoría" :error="errores.categoria_id">
            <select id="inc-categoria" v-model="datos.categoria_id" class="select" :aria-invalid="!!errores.categoria_id">
              <option value="">Seleccioná una categoría…</option>
              <option v-for="c in catalogos.categorias" :key="c.id" :value="String(c.id)">{{ c.nombre }}</option>
            </select>
          </CampoFormulario>

          <CampoFormulario id="inc-prioridad" etiqueta="Prioridad" :error="errores.prioridad">
            <select id="inc-prioridad" v-model="datos.prioridad" class="select" :aria-invalid="!!errores.prioridad">
              <option v-for="p in PRIORIDADES" :key="p" :value="p">{{ ETIQUETA_PRIORIDAD[p] }}</option>
            </select>
          </CampoFormulario>
        </div>
      </div>

      <div class="dialogo-pie">
        <button type="button" class="btn btn-secundario" data-cerrar>Cancelar</button>
        <button type="submit" class="btn btn-primario" :class="{ cargando: guardando }" :disabled="guardando">
          {{ esEdicion ? 'Guardar cambios' : 'Registrar incidencia' }}
        </button>
      </div>
    </form>
  </DialogoModal>
</template>
