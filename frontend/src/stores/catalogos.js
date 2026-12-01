// Store con datos de referencia compartidos: categorías y personal técnico (administradores)
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { categoriasApi, usuariosApi } from '@/services/api';

export const useCatalogosStore = defineStore('catalogos', () => {
  const categorias = ref([]);
  const administradores = ref([]);

  async function cargarCategorias() {
    categorias.value = await categoriasApi.listar();
  }

  async function cargarAdministradores() {
    administradores.value = await usuariosApi.listar('administrador');
  }

  /** Carga lo necesario solo si todavía no está cargado */
  async function asegurar({ conAdministradores = false } = {}) {
    const pendientes = [];
    if (!categorias.value.length) pendientes.push(cargarCategorias());
    if (conAdministradores && !administradores.value.length) pendientes.push(cargarAdministradores());
    await Promise.all(pendientes);
  }

  function reiniciar() {
    categorias.value = [];
    administradores.value = [];
  }

  return { categorias, administradores, cargarCategorias, cargarAdministradores, asegurar, reiniciar };
});
