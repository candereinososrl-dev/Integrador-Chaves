// Rutas de la aplicación (Vue Router, modo "history")
import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useNotificacionesStore } from '@/stores/notificaciones';

const routes = [
  { path: '/', redirect: { name: 'incidencias' } },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/AccesoView.vue'),
    meta: { titulo: 'Ingresar', soloInvitados: true },
  },
  {
    path: '/registro',
    name: 'registro',
    component: () => import('@/views/AccesoView.vue'),
    meta: { titulo: 'Crear cuenta', soloInvitados: true },
  },
  {
    path: '/incidencias',
    name: 'incidencias',
    component: () => import('@/views/IncidenciasView.vue'),
    meta: { titulo: 'Incidencias', requiereAuth: true },
  },
  {
    path: '/estadisticas',
    name: 'estadisticas',
    component: () => import('@/views/EstadisticasView.vue'),
    meta: { titulo: 'Estadísticas', requiereAuth: true },
  },
  {
    path: '/administracion',
    name: 'administracion',
    component: () => import('@/views/AdministracionView.vue'),
    meta: { titulo: 'Administración', requiereAuth: true, soloAdmin: true },
  },
  {
    path: '/:ruta(.*)*',
    name: 'no-encontrada',
    component: () => import('@/views/NoEncontradaView.vue'),
    meta: { titulo: 'Página no encontrada' },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

// Guardia global: controla el acceso según la sesión y el rol
router.beforeEach(async (destino) => {
  const auth = useAuthStore();

  if (destino.meta.requiereAuth && !auth.autenticado) {
    return { name: 'login', query: destino.fullPath !== '/incidencias' ? { volver: destino.fullPath } : {} };
  }

  // La primera vez se valida el token con el servidor y se obtiene el rol actualizado
  if (auth.autenticado && !auth.perfilVerificado) {
    try {
      await auth.cargarPerfil();
    } catch (error) {
      if (error.estado === 401) {
        auth.cerrarSesion();
        return { name: 'login', query: { sesion: 'expirada' } };
      }
      useNotificacionesStore().error(error.message);
    }
  }

  if (destino.meta.soloInvitados && auth.autenticado) return { name: 'incidencias' };
  if (destino.meta.soloAdmin && !auth.esAdmin) return { name: 'incidencias' };
  return true;
});

router.afterEach((destino) => {
  document.title = destino.meta.titulo ? `${destino.meta.titulo} · Mesa de Ayuda IT` : 'Mesa de Ayuda IT';
});

export default router;
