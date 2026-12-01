// Valores permitidos (deben coincidir con los ENUM de la base de datos)
const ROLES = Object.freeze(['empleado', 'administrador']);
const PRIORIDADES = Object.freeze(['baja', 'media', 'alta', 'critica']);
const ESTADOS = Object.freeze(['pendiente', 'en_proceso', 'resuelta']);
const ORDENES = Object.freeze(['recientes', 'antiguas', 'prioridad', 'actualizadas']);

const LIMITES = Object.freeze({
  nombreMin: 2,
  nombreMax: 100,
  emailMax: 150,
  passwordMin: 8,
  passwordMax: 72, // límite de bcrypt
  tituloMin: 5,
  tituloMax: 150,
  descripcionMin: 10,
  descripcionMax: 2000,
  comentarioMax: 255,
  categoriaMin: 2,
  categoriaMax: 60,
  categoriaDescripcionMax: 255,
  busquedaMax: 100,
  porPaginaMax: 50,
});

module.exports = { ROLES, PRIORIDADES, ESTADOS, ORDENES, LIMITES };
