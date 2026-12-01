// Store de notificaciones emergentes ("toasts")
import { defineStore } from 'pinia';
import { ref } from 'vue';

let siguienteId = 1;

export const useNotificacionesStore = defineStore('notificaciones', () => {
  const lista = ref([]);

  function quitar(id) {
    lista.value = lista.value.filter((n) => n.id !== id);
  }

  /** tipo: 'exito' | 'error' | 'info' */
  function notificar(mensaje, tipo = 'info', duracion = 4000) {
    const id = siguienteId++;
    lista.value.push({ id, mensaje, tipo });
    setTimeout(() => quitar(id), duracion);
  }

  return {
    lista,
    quitar,
    notificar,
    exito: (mensaje) => notificar(mensaje, 'exito'),
    error: (mensaje) => notificar(mensaje, 'error', 6000),
  };
});
