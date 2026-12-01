<script setup>
// Barra de búsqueda y filtros. Usa v-model sobre un objeto de filtros.
import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useCatalogosStore } from '@/stores/catalogos';
import { ESTADOS, PRIORIDADES, ETIQUETA_ESTADO, ETIQUETA_PRIORIDAD, ORDENES, REGLAS } from '@/utils/constantes';
import Icono from '@/components/Icono.vue';

const filtros = defineModel({ type: Object, required: true });

const auth = useAuthStore();
const catalogos = useCatalogosStore();
const otrosTecnicos = computed(() => catalogos.administradores.filter((a) => a.id !== auth.usuario?.id));
</script>

<template>
  <form class="filtros" role="search" aria-label="Buscar y filtrar incidencias" @submit.prevent>
    <div class="campo campo-busqueda">
      <label for="filtro-busqueda">Buscar</label>
      <div class="buscador">
        <Icono nombre="buscar" />
        <input
          id="filtro-busqueda"
          v-model="filtros.busqueda"
          class="input"
          type="search"
          :maxlength="REGLAS.busqueda.max"
          placeholder="Título, descripción o N° de incidencia"
          autocomplete="off"
        />
      </div>
    </div>

    <div class="campo">
      <label for="filtro-categoria">Categoría</label>
      <select id="filtro-categoria" v-model="filtros.categoria" class="select">
        <option value="">Todas</option>
        <option v-for="c in catalogos.categorias" :key="c.id" :value="String(c.id)">{{ c.nombre }}</option>
      </select>
    </div>

    <div class="campo">
      <label for="filtro-prioridad">Prioridad</label>
      <select id="filtro-prioridad" v-model="filtros.prioridad" class="select">
        <option value="">Todas</option>
        <option v-for="p in PRIORIDADES" :key="p" :value="p">{{ ETIQUETA_PRIORIDAD[p] }}</option>
      </select>
    </div>

    <div class="campo">
      <label for="filtro-estado">Estado</label>
      <select id="filtro-estado" v-model="filtros.estado" class="select">
        <option value="">Todos</option>
        <option v-for="e in ESTADOS" :key="e" :value="e">{{ ETIQUETA_ESTADO[e] }}</option>
      </select>
    </div>

    <div v-if="auth.esAdmin" class="campo">
      <label for="filtro-asignado">Asignación</label>
      <select id="filtro-asignado" v-model="filtros.asignado" class="select">
        <option value="">Todas</option>
        <option value="mias">Asignadas a mí</option>
        <option value="sin_asignar">Sin asignar</option>
        <option v-for="t in otrosTecnicos" :key="t.id" :value="String(t.id)">{{ t.nombre }}</option>
      </select>
    </div>

    <div class="campo">
      <label for="filtro-orden">Ordenar por</label>
      <select id="filtro-orden" v-model="filtros.orden" class="select">
        <option v-for="o in ORDENES" :key="o.valor" :value="o.valor">{{ o.etiqueta }}</option>
      </select>
    </div>
  </form>
</template>
