// Store de autenticación (Pinia): usuario actual, token y acciones de sesión
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi } from '@/services/api';
import { sesion } from '@/services/sesion';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(sesion.obtenerToken());
  const usuario = ref(sesion.obtenerUsuario());
  const perfilVerificado = ref(false);

  const autenticado = computed(() => Boolean(token.value));
  const esAdmin = computed(() => usuario.value?.rol === 'administrador');

  function guardarSesion(respuesta) {
    token.value = respuesta.token;
    usuario.value = respuesta.usuario;
    perfilVerificado.value = true;
    sesion.guardar(respuesta.token, respuesta.usuario);
  }

  async function iniciarSesion(credenciales) {
    guardarSesion(await authApi.login(credenciales));
  }

  async function registrarse(datos) {
    guardarSesion(await authApi.registrar(datos));
  }

  /** Valida el token con el servidor y actualiza los datos (por ejemplo, si cambió el rol) */
  async function cargarPerfil() {
    const respuesta = await authApi.perfil();
    usuario.value = respuesta.usuario;
    perfilVerificado.value = true;
    sesion.guardarUsuario(respuesta.usuario);
  }

  function cerrarSesion() {
    token.value = null;
    usuario.value = null;
    perfilVerificado.value = false;
    sesion.limpiar();
  }

  return { token, usuario, perfilVerificado, autenticado, esAdmin, iniciarSesion, registrarse, cargarPerfil, cerrarSesion };
});
