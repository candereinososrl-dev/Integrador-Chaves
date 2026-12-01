<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useCatalogosStore } from '@/stores/catalogos';
import { ETIQUETA_ROL } from '@/utils/constantes';
import { iniciales } from '@/utils/formato';
import Icono from '@/components/Icono.vue';

const auth = useAuthStore();
const catalogos = useCatalogosStore();
const router = useRouter();

function salir() {
  auth.cerrarSesion();
  catalogos.reiniciar();
  router.push({ name: 'login' });
}
</script>

<template>
  <header class="barra-superior">
    <div class="barra-contenido">
      <RouterLink class="logo" :to="{ name: 'incidencias' }">
        <span class="logo-icono"><Icono nombre="monitor" /></span>
        <span class="logo-texto">Mesa de Ayuda IT</span>
      </RouterLink>

      <!-- RouterLink agrega aria-current="page" al enlace activo -->
      <nav class="navegacion" aria-label="Secciones">
        <RouterLink :to="{ name: 'incidencias' }">
          <Icono nombre="incidencias" /><span>Incidencias</span>
        </RouterLink>
        <RouterLink :to="{ name: 'estadisticas' }">
          <Icono nombre="estadisticas" /><span>Estadísticas</span>
        </RouterLink>
        <RouterLink v-if="auth.esAdmin" :to="{ name: 'administracion' }">
          <Icono nombre="administracion" /><span>Administración</span>
        </RouterLink>
      </nav>

      <div v-if="auth.usuario" class="usuario-actual">
        <span class="avatar" aria-hidden="true">{{ iniciales(auth.usuario.nombre) }}</span>
        <span class="usuario-datos">
          <strong>{{ auth.usuario.nombre }}</strong>
          <span>{{ ETIQUETA_ROL[auth.usuario.rol] }}</span>
        </span>
        <button class="btn btn-fantasma btn-icono" type="button" title="Cerrar sesión" aria-label="Cerrar sesión" @click="salir">
          <Icono nombre="salir" />
        </button>
      </div>
    </div>
  </header>
</template>
