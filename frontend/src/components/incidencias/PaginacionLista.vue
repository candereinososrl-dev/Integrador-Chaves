<script setup>
import Icono from '@/components/Icono.vue';

defineProps({ paginacion: { type: Object, required: true } });
const emit = defineEmits(['cambiar']);
</script>

<template>
  <nav v-if="paginacion.totalPaginas > 1" class="paginacion" aria-label="Paginación">
    <span>Página {{ paginacion.pagina }} de {{ paginacion.totalPaginas }}</span>
    <div class="paginacion-botones">
      <button class="btn btn-secundario btn-sm" type="button" :disabled="paginacion.pagina <= 1" @click="emit('cambiar', paginacion.pagina - 1)">
        <Icono nombre="flechaIzq" /> Anterior
      </button>
      <button
        class="btn btn-secundario btn-sm"
        type="button"
        :disabled="paginacion.pagina >= paginacion.totalPaginas"
        @click="emit('cambiar', paginacion.pagina + 1)"
      >
        Siguiente <Icono nombre="flechaDer" />
      </button>
    </div>
  </nav>
</template>
