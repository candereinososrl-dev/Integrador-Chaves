<script setup>
// CRUD de categorías (solo administradores)
import { ref, reactive, onMounted } from 'vue';
import { categoriasApi } from '@/services/api';
import { useCatalogosStore } from '@/stores/catalogos';
import { useNotificacionesStore } from '@/stores/notificaciones';
import { useConfirmacion } from '@/composables/useConfirmacion';
import { REGLAS } from '@/utils/constantes';
import { validar, soloErrores } from '@/utils/validaciones';
import { asignarErrores, aplicarErrorApi, limpiarErrores, enfocarPrimerError } from '@/utils/formularios';
import DialogoModal from '@/components/DialogoModal.vue';
import CampoFormulario from '@/components/CampoFormulario.vue';
import EstadoVacio from '@/components/EstadoVacio.vue';
import IndicadorCarga from '@/components/IndicadorCarga.vue';
import Icono from '@/components/Icono.vue';

const catalogos = useCatalogosStore();
const notificaciones = useNotificacionesStore();
const { confirmar } = useConfirmacion();

const cargando = ref(false);
const error = ref('');

const modalAbierto = ref(false);
const editandoId = ref(null);
const formulario = ref(null);
const datos = reactive({ nombre: '', descripcion: '' });
const errores = reactive({});
const errorGeneral = ref('');
const guardando = ref(false);

async function cargar() {
  cargando.value = true;
  try {
    await catalogos.cargarCategorias();
    error.value = '';
  } catch (e) {
    error.value = e.message;
  } finally {
    cargando.value = false;
  }
}

function abrir(categoria = null) {
  editandoId.value = categoria?.id ?? null;
  datos.nombre = categoria?.nombre ?? '';
  datos.descripcion = categoria?.descripcion ?? '';
  limpiarErrores(errores);
  errorGeneral.value = '';
  modalAbierto.value = true;
}

async function guardar() {
  errorGeneral.value = '';
  const encontrados = soloErrores({
    nombre: validar.longitud(datos.nombre, REGLAS.categoria, 'El nombre'),
    descripcion: validar.longitud(datos.descripcion, REGLAS.categoriaDescripcion, 'La descripción'),
  });
  asignarErrores(errores, encontrados);
  if (Object.keys(encontrados).length) return enfocarPrimerError(formulario.value);

  guardando.value = true;
  try {
    const cuerpo = { nombre: datos.nombre.trim(), descripcion: datos.descripcion.trim() };
    if (editandoId.value) await categoriasApi.actualizar(editandoId.value, cuerpo);
    else await categoriasApi.crear(cuerpo);
    notificaciones.exito(editandoId.value ? 'Categoría actualizada' : 'Categoría creada');
    modalAbierto.value = false;
    await cargar();
  } catch (e) {
    errorGeneral.value = aplicarErrorApi(e, errores, ['nombre', 'descripcion']);
    enfocarPrimerError(formulario.value);
  } finally {
    guardando.value = false;
  }
}

async function eliminar(categoria) {
  const aceptado = await confirmar({
    titulo: `¿Eliminar la categoría "${categoria.nombre}"?`,
    mensaje: 'Esta acción no se puede deshacer.',
    textoBoton: 'Eliminar',
    peligro: true,
  });
  if (!aceptado) return;
  try {
    await categoriasApi.eliminar(categoria.id);
    notificaciones.exito('Categoría eliminada');
    await cargar();
  } catch (e) {
    notificaciones.error(e.message);
  }
}

onMounted(cargar);
</script>

<template>
  <div class="tarjeta">
    <div class="tarjeta-cabecera">
      <h2>Categorías</h2>
      <button class="btn btn-secundario btn-sm" type="button" @click="abrir()"><Icono nombre="mas" :grosor="2.2" /> Nueva</button>
    </div>

    <IndicadorCarga v-if="cargando && !catalogos.categorias.length" texto="Cargando categorías…" />
    <EstadoVacio v-else-if="error" titulo="No se pudieron cargar las categorías" :texto="error" />
    <EstadoVacio v-else-if="!catalogos.categorias.length" titulo="No hay categorías" texto="Creá la primera con el botón “Nueva”." />

    <div v-else class="tabla-contenedor">
      <table class="tabla tabla-responsive">
        <thead>
          <tr>
            <th scope="col">Categoría</th>
            <th scope="col">Incidencias</th>
            <th scope="col"><span class="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in catalogos.categorias" :key="c.id">
            <td class="celda-titulo">
              <strong>{{ c.nombre }}</strong>
              <span>{{ c.descripcion || 'Sin descripción' }}</span>
            </td>
            <td data-etiqueta="Incidencias" class="num">{{ c.cantidad_incidencias }}</td>
            <td>
              <div class="acciones-fila">
                <button class="btn btn-fantasma btn-icono" type="button" title="Editar" :aria-label="`Editar ${c.nombre}`" @click="abrir(c)">
                  <Icono nombre="editar" />
                </button>
                <button
                  class="btn btn-fantasma btn-icono"
                  type="button"
                  :aria-label="`Eliminar ${c.nombre}`"
                  :disabled="c.cantidad_incidencias > 0"
                  :title="c.cantidad_incidencias > 0 ? 'No se puede eliminar: tiene incidencias asociadas' : 'Eliminar'"
                  @click="eliminar(c)"
                >
                  <Icono nombre="eliminar" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <DialogoModal :abierto="modalAbierto" tamanio="chico" etiquetado-por="form-categoria-titulo" @cerrar="modalAbierto = false">
      <form ref="formulario" novalidate @submit.prevent="guardar">
        <div class="dialogo-cabecera">
          <h2 id="form-categoria-titulo">{{ editandoId ? 'Editar categoría' : 'Nueva categoría' }}</h2>
          <button type="button" class="btn btn-fantasma btn-icono" data-cerrar aria-label="Cerrar"><Icono nombre="cerrar" /></button>
        </div>
        <div class="dialogo-cuerpo">
          <div v-if="errorGeneral" class="alerta alerta-error" role="alert">{{ errorGeneral }}</div>
          <CampoFormulario id="cat-nombre" etiqueta="Nombre" :error="errores.nombre">
            <input id="cat-nombre" v-model="datos.nombre" class="input" :maxlength="REGLAS.categoria.max" autofocus :aria-invalid="!!errores.nombre" />
          </CampoFormulario>
          <CampoFormulario id="cat-descripcion" etiqueta="Descripción" opcional :error="errores.descripcion">
            <input
              id="cat-descripcion"
              v-model="datos.descripcion"
              class="input"
              :maxlength="REGLAS.categoriaDescripcion.max"
              :aria-invalid="!!errores.descripcion"
            />
          </CampoFormulario>
        </div>
        <div class="dialogo-pie">
          <button type="button" class="btn btn-secundario" data-cerrar>Cancelar</button>
          <button type="submit" class="btn btn-primario" :class="{ cargando: guardando }" :disabled="guardando">Guardar</button>
        </div>
      </form>
    </DialogoModal>
  </div>
</template>
