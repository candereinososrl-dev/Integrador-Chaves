<script setup>
// Lista de usuarios con cambio de rol (solo administradores)
import { ref, onMounted } from 'vue';
import { usuariosApi } from '@/services/api';
import { useAuthStore } from '@/stores/auth';
import { useCatalogosStore } from '@/stores/catalogos';
import { useNotificacionesStore } from '@/stores/notificaciones';
import { useConfirmacion } from '@/composables/useConfirmacion';
import { ROLES, ETIQUETA_ROL } from '@/utils/constantes';
import { formatearFecha, iniciales } from '@/utils/formato';
import EstadoVacio from '@/components/EstadoVacio.vue';
import IndicadorCarga from '@/components/IndicadorCarga.vue';

const auth = useAuthStore();
const catalogos = useCatalogosStore();
const notificaciones = useNotificacionesStore();
const { confirmar } = useConfirmacion();

const usuarios = ref([]);
const cargando = ref(false);
const error = ref('');
const actualizando = ref(null);

async function cargar() {
  cargando.value = true;
  try {
    usuarios.value = await usuariosApi.listar();
    error.value = '';
  } catch (e) {
    error.value = e.message;
  } finally {
    cargando.value = false;
  }
}

async function cambiarRol(usuario, evento) {
  const nuevoRol = evento.target.value;
  const aceptado = await confirmar({
    titulo: `¿Cambiar el rol de ${usuario.nombre} a ${ETIQUETA_ROL[nuevoRol]}?`,
    mensaje:
      nuevoRol === 'administrador'
        ? 'Podrá ver y gestionar todas las incidencias, y acceder a la sección de administración.'
        : 'Perderá el acceso de administrador. Sus incidencias abiertas asignadas quedarán sin asignar.',
    textoBoton: 'Cambiar rol',
    peligro: nuevoRol === 'empleado',
  });
  if (!aceptado) {
    evento.target.value = usuario.rol; // se revierte el selector
    return;
  }

  actualizando.value = usuario.id;
  try {
    await usuariosApi.cambiarRol(usuario.id, nuevoRol);
    notificaciones.exito(`Rol actualizado: ${usuario.nombre} ahora es ${ETIQUETA_ROL[nuevoRol].toLowerCase()}`);
    await Promise.all([cargar(), catalogos.cargarAdministradores()]);
  } catch (e) {
    evento.target.value = usuario.rol;
    notificaciones.error(e.message);
  } finally {
    actualizando.value = null;
  }
}

onMounted(cargar);
</script>

<template>
  <IndicadorCarga v-if="cargando && !usuarios.length" texto="Cargando usuarios…" />
  <EstadoVacio v-else-if="error" titulo="No se pudieron cargar los usuarios" :texto="error" />
  <div v-else class="tabla-contenedor">
    <table class="tabla tabla-responsive">
      <thead>
        <tr>
          <th scope="col">Usuario</th>
          <th scope="col">Rol</th>
          <th scope="col">Reportadas</th>
          <th scope="col" title="Incidencias abiertas asignadas">Asignadas</th>
          <th scope="col">Registro</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="u in usuarios" :key="u.id">
          <td class="celda-titulo">
            <div class="usuario-celda">
              <span class="avatar" aria-hidden="true">{{ iniciales(u.nombre) }}</span>
              <div>
                <strong>{{ u.nombre }} <span v-if="u.id === auth.usuario?.id" class="muted small">(vos)</span></strong>
                <span>{{ u.email }}</span>
              </div>
            </div>
          </td>
          <td data-etiqueta="Rol">
            <select
              class="select select-rol"
              :value="u.rol"
              :aria-label="`Rol de ${u.nombre}`"
              :disabled="u.id === auth.usuario?.id || actualizando === u.id"
              :title="u.id === auth.usuario?.id ? 'No podés cambiar tu propio rol' : undefined"
              @change="cambiarRol(u, $event)"
            >
              <option v-for="r in ROLES" :key="r" :value="r">{{ ETIQUETA_ROL[r] }}</option>
            </select>
          </td>
          <td data-etiqueta="Reportadas" class="num">{{ u.incidencias_reportadas }}</td>
          <td data-etiqueta="Asignadas (abiertas)" class="num">{{ u.rol === 'administrador' ? u.incidencias_asignadas_abiertas : '—' }}</td>
          <td data-etiqueta="Registro" class="celda-fecha">{{ formatearFecha(u.fecha_registro) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
