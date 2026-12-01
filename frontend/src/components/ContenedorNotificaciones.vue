<script setup>
// Muestra las notificaciones del store. Se usa la API "popover" para que queden
// por encima de cualquier diálogo modal abierto.
import { ref, watch, onMounted } from 'vue';
import { useNotificacionesStore } from '@/stores/notificaciones';

const notificaciones = useNotificacionesStore();
const contenedor = ref(null);
const soportaPopover = typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;

function actualizarPopover() {
  const el = contenedor.value;
  if (!el || !soportaPopover) return;
  const abierto = el.matches(':popover-open');
  if (notificaciones.lista.length) {
    if (abierto) el.hidePopover(); // se vuelve a abrir para quedar arriba de todo
    el.showPopover();
  } else if (abierto) {
    el.hidePopover();
  }
}

watch(() => notificaciones.lista.length, actualizarPopover, { flush: 'post' });
onMounted(actualizarPopover);
</script>

<template>
  <div ref="contenedor" class="toasts" :popover="soportaPopover ? 'manual' : undefined" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="n in notificaciones.lista" :key="n.id" class="toast" :class="n.tipo" @click="notificaciones.quitar(n.id)">
        {{ n.mensaje }}
      </div>
    </TransitionGroup>
  </div>
</template>
