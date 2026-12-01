<script setup>
import { useRoute } from 'vue-router';
import BarraSuperior from '@/components/BarraSuperior.vue';
import ContenedorNotificaciones from '@/components/ContenedorNotificaciones.vue';
import DialogoConfirmacion from '@/components/DialogoConfirmacion.vue';

const route = useRoute();
</script>

<template>
  <!-- Pantallas con sesión iniciada: barra superior + contenido -->
  <template v-if="route.meta.requiereAuth">
    <BarraSuperior />
    <main class="contenido">
      <RouterView />
    </main>
  </template>
  <!-- Pantallas públicas (login, registro, 404) -->
  <RouterView v-else />

  <ContenedorNotificaciones />
  <DialogoConfirmacion />
</template>
