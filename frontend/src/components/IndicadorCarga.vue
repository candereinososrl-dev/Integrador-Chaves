<script setup>
defineProps({ texto: { type: String, default: 'Cargando…' } });
</script>

<template>
  <div class="cargando-bloque" role="status">
    <div class="spinner"></div>
    <span>{{ texto }}</span>
  </div>
</template>
