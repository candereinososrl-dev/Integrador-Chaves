<script setup>
import Icono from '@/components/Icono.vue';

defineProps({
  titulo: { type: String, required: true },
  texto: { type: String, default: '' },
});
</script>

<template>
  <div class="estado-vacio">
    <Icono nombre="vacio" />
    <h3>{{ titulo }}</h3>
    <p v-if="texto">{{ texto }}</p>
    <slot />
  </div>
</template>
