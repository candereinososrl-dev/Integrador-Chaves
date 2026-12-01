// Cliente de la API REST con axios: token JWT, JSON y manejo centralizado de errores
import axios from 'axios';
import { sesion } from './sesion';

export class ErrorApi extends Error {
  constructor(mensaje, estado, detalles = []) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado; // código HTTP (0 si no hubo respuesta)
    this.detalles = detalles; // errores de validación [{ campo, mensaje }]
  }
}

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { Accept: 'application/json' },
  timeout: 15000,
});

// Función que se ejecuta cuando el servidor responde 401 (token vencido o inválido)
let manejarSesionExpirada = () => {};
export const alExpirarSesion = (fn) => {
  manejarSesionExpirada = fn;
};

// Antes de cada petición: agrega el token JWT
http.interceptors.request.use((config) => {
  const token = sesion.obtenerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Después de cada respuesta: convierte los errores HTTP en ErrorApi con un mensaje legible
http.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const estado = error.response?.status ?? 0;
    const cuerpo = error.response?.data;
    let mensaje = cuerpo?.error;
    if (!mensaje) {
      mensaje =
        estado === 0
          ? 'No se pudo conectar con el servidor. Verificá que esté en ejecución.'
          : `Ocurrió un error inesperado (código ${estado})`;
    }

    const ruta = error.config?.url || '';
    const esAcceso = ruta.startsWith('/auth/login') || ruta.startsWith('/auth/registro');
    if (estado === 401 && !esAcceso) manejarSesionExpirada();

    return Promise.reject(new ErrorApi(mensaje, estado, cuerpo?.detalles || []));
  },
);

const datos = (respuesta) => respuesta.data;

/** Quita los parámetros vacíos del query string */
const limpiarParametros = (parametros = {}) =>
  Object.fromEntries(Object.entries(parametros).filter(([, valor]) => valor !== '' && valor !== null && valor !== undefined));

// ---------- Servicios por recurso ----------
export const authApi = {
  login: (credenciales) => http.post('/auth/login', credenciales).then(datos),
  registrar: (usuario) => http.post('/auth/registro', usuario).then(datos),
  perfil: () => http.get('/auth/perfil').then(datos),
};

export const incidenciasApi = {
  listar: (filtros) => http.get('/incidencias', { params: limpiarParametros(filtros) }).then(datos),
  obtener: (id) => http.get(`/incidencias/${id}`).then(datos),
  historial: (id) => http.get(`/incidencias/${id}/historial`).then(datos),
  crear: (incidencia) => http.post('/incidencias', incidencia).then(datos),
  actualizar: (id, incidencia) => http.put(`/incidencias/${id}`, incidencia).then(datos),
  eliminar: (id) => http.delete(`/incidencias/${id}`).then(datos),
  cambiarEstado: (id, estado, comentario) => http.patch(`/incidencias/${id}/estado`, { estado, comentario }).then(datos),
  cambiarPrioridad: (id, prioridad) => http.patch(`/incidencias/${id}/prioridad`, { prioridad }).then(datos),
  asignar: (id, asignadoA) => http.patch(`/incidencias/${id}/asignacion`, { asignado_a: asignadoA }).then(datos),
};

export const categoriasApi = {
  listar: () => http.get('/categorias').then(datos),
  crear: (categoria) => http.post('/categorias', categoria).then(datos),
  actualizar: (id, categoria) => http.put(`/categorias/${id}`, categoria).then(datos),
  eliminar: (id) => http.delete(`/categorias/${id}`).then(datos),
};

export const usuariosApi = {
  listar: (rol) => http.get('/usuarios', { params: limpiarParametros({ rol }) }).then(datos),
  cambiarRol: (id, rol) => http.patch(`/usuarios/${id}/rol`, { rol }).then(datos),
};

export const estadisticasApi = {
  obtener: () => http.get('/estadisticas').then(datos),
};
