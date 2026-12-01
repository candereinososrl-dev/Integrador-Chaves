// Validaciones de los datos que llegan a la API.
// Cada función devuelve los datos "limpios" o lanza un ApiError 400 con el detalle por campo.
const ApiError = require('./ApiError');
const { ROLES, PRIORIDADES, ESTADOS, ORDENES, LIMITES } = require('./constantes');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');

function lanzarSiHayErrores(errores) {
  if (errores.length > 0) {
    throw ApiError.solicitudInvalida('Los datos enviados no son válidos', errores);
  }
}

/** Convierte a entero positivo o devuelve null si no es válido */
function enteroPositivo(valor) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0 ? numero : null;
}

function validarId(valor, nombre = 'id') {
  const id = enteroPositivo(valor);
  if (!id) {
    throw ApiError.solicitudInvalida(`El parámetro "${nombre}" debe ser un número entero positivo`);
  }
  return id;
}

function validarRegistro(body = {}) {
  const errores = [];
  const nombre = texto(body.nombre);
  const email = texto(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (nombre.length < LIMITES.nombreMin || nombre.length > LIMITES.nombreMax) {
    errores.push({ campo: 'nombre', mensaje: `El nombre debe tener entre ${LIMITES.nombreMin} y ${LIMITES.nombreMax} caracteres` });
  }
  if (!EMAIL_REGEX.test(email) || email.length > LIMITES.emailMax) {
    errores.push({ campo: 'email', mensaje: 'Ingresá un email válido' });
  }
  if (
    password.length < LIMITES.passwordMin ||
    password.length > LIMITES.passwordMax ||
    !/[A-Za-z]/.test(password) ||
    !/\d/.test(password)
  ) {
    errores.push({
      campo: 'password',
      mensaje: `La contraseña debe tener entre ${LIMITES.passwordMin} y ${LIMITES.passwordMax} caracteres e incluir al menos una letra y un número`,
    });
  }

  lanzarSiHayErrores(errores);
  return { nombre, email, password };
}

function validarLogin(body = {}) {
  const errores = [];
  const email = texto(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email) errores.push({ campo: 'email', mensaje: 'El email es obligatorio' });
  else if (!EMAIL_REGEX.test(email)) errores.push({ campo: 'email', mensaje: 'Ingresá un email válido' });
  if (!password) errores.push({ campo: 'password', mensaje: 'La contraseña es obligatoria' });

  lanzarSiHayErrores(errores);
  return { email, password };
}

function validarIncidencia(body = {}) {
  const errores = [];
  const titulo = texto(body.titulo);
  const descripcion = texto(body.descripcion);
  const categoriaId = enteroPositivo(body.categoria_id);
  const prioridad = texto(body.prioridad);

  if (titulo.length < LIMITES.tituloMin || titulo.length > LIMITES.tituloMax) {
    errores.push({ campo: 'titulo', mensaje: `El título debe tener entre ${LIMITES.tituloMin} y ${LIMITES.tituloMax} caracteres` });
  }
  if (descripcion.length < LIMITES.descripcionMin || descripcion.length > LIMITES.descripcionMax) {
    errores.push({
      campo: 'descripcion',
      mensaje: `La descripción debe tener entre ${LIMITES.descripcionMin} y ${LIMITES.descripcionMax} caracteres`,
    });
  }
  if (!categoriaId) errores.push({ campo: 'categoria_id', mensaje: 'Seleccioná una categoría válida' });
  if (!PRIORIDADES.includes(prioridad)) {
    errores.push({ campo: 'prioridad', mensaje: `La prioridad debe ser una de: ${PRIORIDADES.join(', ')}` });
  }

  lanzarSiHayErrores(errores);
  return { titulo, descripcion, categoriaId, prioridad };
}

function validarCambioEstado(body = {}) {
  const errores = [];
  const estado = texto(body.estado);
  const comentario = texto(body.comentario);

  if (!ESTADOS.includes(estado)) {
    errores.push({ campo: 'estado', mensaje: `El estado debe ser uno de: ${ESTADOS.join(', ')}` });
  }
  if (comentario.length > LIMITES.comentarioMax) {
    errores.push({ campo: 'comentario', mensaje: `El comentario no puede superar los ${LIMITES.comentarioMax} caracteres` });
  }

  lanzarSiHayErrores(errores);
  return { estado, comentario: comentario || null };
}

function validarPrioridad(body = {}) {
  const prioridad = texto(body.prioridad);
  if (!PRIORIDADES.includes(prioridad)) {
    lanzarSiHayErrores([{ campo: 'prioridad', mensaje: `La prioridad debe ser una de: ${PRIORIDADES.join(', ')}` }]);
  }
  return { prioridad };
}

function validarAsignacion(body = {}) {
  if (!Object.prototype.hasOwnProperty.call(body, 'asignado_a')) {
    lanzarSiHayErrores([{ campo: 'asignado_a', mensaje: 'Indicá el usuario a asignar (o null para quitar la asignación)' }]);
  }
  if (body.asignado_a === null || body.asignado_a === '') return { asignadoA: null };

  const asignadoA = enteroPositivo(body.asignado_a);
  if (!asignadoA) lanzarSiHayErrores([{ campo: 'asignado_a', mensaje: 'El usuario asignado no es válido' }]);
  return { asignadoA };
}

function validarRol(body = {}) {
  const rol = texto(body.rol);
  if (!ROLES.includes(rol)) {
    lanzarSiHayErrores([{ campo: 'rol', mensaje: `El rol debe ser uno de: ${ROLES.join(', ')}` }]);
  }
  return { rol };
}

function validarCategoria(body = {}) {
  const errores = [];
  const nombre = texto(body.nombre);
  const descripcion = texto(body.descripcion);

  if (nombre.length < LIMITES.categoriaMin || nombre.length > LIMITES.categoriaMax) {
    errores.push({ campo: 'nombre', mensaje: `El nombre debe tener entre ${LIMITES.categoriaMin} y ${LIMITES.categoriaMax} caracteres` });
  }
  if (descripcion.length > LIMITES.categoriaDescripcionMax) {
    errores.push({
      campo: 'descripcion',
      mensaje: `La descripción no puede superar los ${LIMITES.categoriaDescripcionMax} caracteres`,
    });
  }

  lanzarSiHayErrores(errores);
  return { nombre, descripcion: descripcion || null };
}

/** Valida los filtros de búsqueda del listado de incidencias (query string) */
function validarFiltros(query = {}) {
  const errores = [];
  const filtros = {
    busqueda: texto(query.busqueda),
    categoriaId: null,
    prioridad: null,
    estado: null,
    asignado: null,
    orden: 'recientes',
    pagina: 1,
    limite: 10,
  };

  if (filtros.busqueda.length > LIMITES.busquedaMax) {
    errores.push({ campo: 'busqueda', mensaje: `La búsqueda no puede superar los ${LIMITES.busquedaMax} caracteres` });
  }
  if (query.categoria) {
    filtros.categoriaId = enteroPositivo(query.categoria);
    if (!filtros.categoriaId) errores.push({ campo: 'categoria', mensaje: 'Categoría inválida' });
  }
  if (query.prioridad) {
    if (PRIORIDADES.includes(query.prioridad)) filtros.prioridad = query.prioridad;
    else errores.push({ campo: 'prioridad', mensaje: 'Prioridad inválida' });
  }
  if (query.estado) {
    if (ESTADOS.includes(query.estado)) filtros.estado = query.estado;
    else errores.push({ campo: 'estado', mensaje: 'Estado inválido' });
  }
  if (query.asignado) {
    if (query.asignado === 'sin_asignar' || query.asignado === 'mias') filtros.asignado = query.asignado;
    else if (enteroPositivo(query.asignado)) filtros.asignado = enteroPositivo(query.asignado);
    else errores.push({ campo: 'asignado', mensaje: 'Filtro de asignación inválido' });
  }
  if (query.orden) {
    if (ORDENES.includes(query.orden)) filtros.orden = query.orden;
    else errores.push({ campo: 'orden', mensaje: `El orden debe ser uno de: ${ORDENES.join(', ')}` });
  }
  if (query.pagina) {
    filtros.pagina = enteroPositivo(query.pagina);
    if (!filtros.pagina) errores.push({ campo: 'pagina', mensaje: 'La página debe ser un entero positivo' });
  }
  if (query.limite) {
    filtros.limite = enteroPositivo(query.limite);
    if (!filtros.limite || filtros.limite > LIMITES.porPaginaMax) {
      errores.push({ campo: 'limite', mensaje: `El límite debe estar entre 1 y ${LIMITES.porPaginaMax}` });
    }
  }

  lanzarSiHayErrores(errores);
  return filtros;
}

module.exports = {
  validarId,
  validarRegistro,
  validarLogin,
  validarIncidencia,
  validarCambioEstado,
  validarPrioridad,
  validarAsignacion,
  validarRol,
  validarCategoria,
  validarFiltros,
};
