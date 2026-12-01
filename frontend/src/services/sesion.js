// Persistencia de la sesión (token JWT y datos del usuario) en localStorage
const CLAVE_TOKEN = 'token';
const CLAVE_USUARIO = 'usuario';

function leer(clave) {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null; // almacenamiento no disponible (modo privado, bloqueado, etc.)
  }
}

function escribir(clave, valor) {
  try {
    if (valor === null) localStorage.removeItem(clave);
    else localStorage.setItem(clave, valor);
  } catch {
    /* almacenamiento no disponible */
  }
}

export const sesion = {
  obtenerToken: () => leer(CLAVE_TOKEN),
  obtenerUsuario() {
    try {
      return JSON.parse(leer(CLAVE_USUARIO));
    } catch {
      return null;
    }
  },
  guardar(token, usuario) {
    escribir(CLAVE_TOKEN, token);
    escribir(CLAVE_USUARIO, JSON.stringify(usuario));
  },
  guardarUsuario(usuario) {
    escribir(CLAVE_USUARIO, JSON.stringify(usuario));
  },
  limpiar() {
    escribir(CLAVE_TOKEN, null);
    escribir(CLAVE_USUARIO, null);
  },
};
