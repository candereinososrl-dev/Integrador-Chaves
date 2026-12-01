<script setup>
// Envoltorio del elemento nativo <dialog>: modal accesible que se abre/cierra con la prop "abierto".
// Se cierra con Escape, con el botón [data-cerrar] o haciendo clic en el fondo.
import { ref, watch, onMounted } from 'vue';

const props = defineProps({
  abierto: { type: Boolean, default: false },
  tamanio: { type: String, default: '' }, // '', 'chico' o 'ancho'
  etiquetadoPor: { type: String, default: undefined },
});
const emit = defineEmits(['cerrar']);
const dialogo = ref(null);

function sincronizar(abierto) {
  const el = dialogo.value;
  if (!el) return;
  if (abierto && !el.open) el.showModal();
  if (!abierto && el.open) el.close();
}

watch(() => props.abierto, sincronizar, { flush: 'post' });
onMounted(() => sincronizar(props.abierto));

function alCerrarNativo() {
  if (props.abierto) emit('cerrar');
}

function alHacerClic(evento) {
  if (evento.target === dialogo.value || evento.target.closest('[data-cerrar]')) emit('cerrar');
}
</script>

<template>
  <dialog
    ref="dialogo"
    :class="{ 'dialogo-chico': tamanio === 'chico', 'dialogo-ancho': tamanio === 'ancho' }"
    :aria-labelledby="etiquetadoPor"
    @close="alCerrarNativo"
    @click="alHacerClic"
  >
    <slot v-if="abierto" />
  </dialog>
</template>
