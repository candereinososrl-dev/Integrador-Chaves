// Ayudas para mostrar errores de validación en los formularios
import { nextTick } from 'vue';

/** Vacía un objeto reactivo de errores */
export function limpiarErrores(errores) {
  Object.keys(errores).forEach((campo) => delete errores[campo]);
}

/** Copia los errores { campo: mensaje } en el objeto reactivo */
export function asignarErrores(errores, nuevos) {
  limpiarErrores(errores);
  Object.assign(errores, nuevos);
}

/**
 * Aplica un ErrorApi del backend: si trae "detalles" por campo los muestra junto a cada input;
 * si no, devuelve el mensaje general para mostrarlo en una alerta.
 */
export function aplicarErrorApi(error, errores, camposDelFormulario = []) {
  limpiarErrores(errores);
  const detalles = error.detalles || [];
  const conCampo = detalles.filter((d) => camposDelFormulario.includes(d.campo));
  conCampo.forEach(({ campo, mensaje }) => (errores[campo] = mensaje));
  if (conCampo.length === 0) return error.message;
  const sinCampo = detalles.filter((d) => !camposDelFormulario.includes(d.campo));
  return sinCampo.map((d) => d.mensaje).join('. ');
}

/** Lleva el foco al primer campo con error dentro de un elemento */
export function enfocarPrimerError(raiz) {
  nextTick(() => raiz?.querySelector('[aria-invalid="true"]')?.focus());
}
