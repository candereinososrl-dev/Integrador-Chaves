<script setup>
import { ETIQUETA_ESTADO } from '@/utils/constantes';

defineProps({ estado: { type: String, required: true } });
</script>

<template>
  <span class="badge" :class="`badge-${estado}`"><span class="punto"></span>{{ ETIQUETA_ESTADO[estado] ?? estado }}</span>
</template>
