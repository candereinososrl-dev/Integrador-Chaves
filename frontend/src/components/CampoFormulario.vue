<script setup>
// Campo de formulario: etiqueta + control (slot) + ayuda + contador + mensaje de error
defineProps({
  id: { type: String, required: true },
  etiqueta: { type: String, default: '' },
  error: { type: String, default: '' },
  ayuda: { type: String, default: '' },
  opcional: { type: Boolean, default: false },
  contador: { type: String, default: '' },
});
</script>

<template>
  <div class="campo" :class="{ 'con-error': error }">
    <label v-if="etiqueta" :for="id">
      {{ etiqueta }}<span v-if="opcional" class="muted"> (opcional)</span>
    </label>
    <slot />
    <span v-if="ayuda" :id="`${id}-ayuda`" class="ayuda">{{ ayuda }}</span>
    <span v-if="contador" class="contador">{{ contador }}</span>
    <span :id="`${id}-error`" class="error-campo">{{ error }}</span>
  </div>
</template>
