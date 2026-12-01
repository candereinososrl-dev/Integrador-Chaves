// Punto de entrada de la aplicación Vue
import { createApp } from 'vue';
import { createPinia } from 'pinia';

import App from './App.vue';
import router from './router';
import { vTooltip } from './directives/tooltip';
import { alExpirarSesion } from './services/api';
import { useAuthStore } from './stores/auth';
import { useCatalogosStore } from './stores/catalogos';
import './assets/styles.css';

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.directive('tooltip', vTooltip);

// Si el servidor responde 401 (token vencido o inválido) se cierra la sesión y se vuelve al login
alExpirarSesion(() => {
  useAuthStore().cerrarSesion();
  useCatalogosStore().reiniciar();
  if (router.currentRoute.value.meta.requiereAuth) {
    router.replace({ name: 'login', query: { sesion: 'expirada' } });
  }
});

app.mount('#app');
