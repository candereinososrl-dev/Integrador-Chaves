// Valores permitidos y sus etiquetas legibles (deben coincidir con el backend)
export const ESTADOS = ['pendiente', 'en_proceso', 'resuelta'];
export const PRIORIDADES = ['baja', 'media', 'alta', 'critica'];
export const ROLES = ['empleado', 'administrador'];

export const ETIQUETA_ESTADO = { pendiente: 'Pendiente', en_proceso: 'En proceso', resuelta: 'Resuelta' };
export const ETIQUETA_PRIORIDAD = { baja: 'Baja', media: 'Media', alta: 'Alta', critica: 'Crítica' };
export const ETIQUETA_ROL = { empleado: 'Empleado', administrador: 'Administrador' };

export const ORDENES = [
  { valor: 'recientes', etiqueta: 'Más recientes' },
  { valor: 'antiguas', etiqueta: 'Más antiguas' },
  { valor: 'prioridad', etiqueta: 'Mayor prioridad' },
  { valor: 'actualizadas', etiqueta: 'Última actualización' },
];

// Reglas de validación (las mismas que aplica el backend)
export const REGLAS = {
  nombre: { min: 2, max: 100 },
  email: { max: 150 },
  password: { min: 8, max: 72 },
  titulo: { min: 5, max: 150 },
  descripcion: { min: 10, max: 2000 },
  comentario: { max: 255 },
  categoria: { min: 2, max: 60 },
  categoriaDescripcion: { max: 255 },
  busqueda: { max: 100 },
};

export const POR_PAGINA = 10;
