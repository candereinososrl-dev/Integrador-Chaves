// Diálogo de confirmación reutilizable que devuelve una promesa:
//   const { confirmar } = useConfirmacion();
//   if (await confirmar({ titulo: '¿Eliminar?', peligro: true })) { ... }
import { reactive } from 'vue';

const estado = reactive({
  abierto: false,
  titulo: '',
  mensaje: '',
  textoBoton: 'Confirmar',
  peligro: false,
});
let resolverPromesa = null;

export function useConfirmacion() {
  function confirmar(opciones = {}) {
    Object.assign(estado, {
      titulo: '¿Confirmás la acción?',
      mensaje: '',
      textoBoton: 'Confirmar',
      peligro: false,
      ...opciones,
      abierto: true,
    });
    return new Promise((resolver) => {
      resolverPromesa = resolver;
    });
  }

  function responder(aceptado) {
    estado.abierto = false;
    resolverPromesa?.(aceptado);
    resolverPromesa = null;
  }

  return { estado, confirmar, responder };
}
