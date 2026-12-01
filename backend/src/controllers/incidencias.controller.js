// Lógica de negocio y reglas de permisos de las incidencias
const ApiError = require('../utils/ApiError');
const Incidencia = require('../models/incidencia.model');
const Categoria = require('../models/categoria.model');
const Usuario = require('../models/usuario.model');
const {
  validarId,
  validarIncidencia,
  validarFiltros,
  validarCambioEstado,
  validarPrioridad,
  validarAsignacion,
} = require('../utils/validaciones');

const esAdmin = (usuario) => usuario.rol === 'administrador';

/**
 * Busca la incidencia y verifica que el usuario pueda verla:
 * los administradores ven todas; los empleados solo las propias.
 */
async function obtenerConPermiso(id, usuario) {
  const incidencia = await Incidencia.buscarPorId(id);
  if (!incidencia) throw ApiError.noEncontrado('La incidencia no existe');
  if (!esAdmin(usuario) && incidencia.usuario.id !== usuario.id) {
    throw ApiError.prohibido('Solo podés consultar tus propias incidencias');
  }
  return incidencia;
}

async function verificarCategoria(categoriaId) {
  const categoria = await Categoria.buscarPorId(categoriaId);
  if (!categoria) {
    throw ApiError.solicitudInvalida('Los datos enviados no son válidos', [
      { campo: 'categoria_id', mensaje: 'La categoría seleccionada no existe' },
    ]);
  }
}

/** GET /api/incidencias — listado con búsqueda, filtros, orden y paginación */
async function listar(req, res) {
  const filtros = validarFiltros(req.query);
  const { datos, total } = await Incidencia.listar(filtros, {
    usuarioId: esAdmin(req.usuario) ? null : req.usuario.id,
    usuarioActualId: req.usuario.id,
  });

  res.json({
    datos,
    paginacion: {
      pagina: filtros.pagina,
      limite: filtros.limite,
      total,
      totalPaginas: Math.max(1, Math.ceil(total / filtros.limite)),
    },
  });
}

/** GET /api/incidencias/:id */
async function obtener(req, res) {
  const id = validarId(req.params.id);
  res.json(await obtenerConPermiso(id, req.usuario));
}

/** POST /api/incidencias — cualquier usuario autenticado puede reportar */
async function crear(req, res) {
  const datos = validarIncidencia(req.body);
  await verificarCategoria(datos.categoriaId);

  const incidencia = await Incidencia.crear(datos, req.usuario.id);
  res.status(201).location(`/api/incidencias/${incidencia.id}`).json(incidencia);
}

/** PUT /api/incidencias/:id — solo quien la reportó y mientras esté pendiente */
async function actualizar(req, res) {
  const id = validarId(req.params.id);
  const incidencia = await obtenerConPermiso(id, req.usuario);

  if (incidencia.usuario.id !== req.usuario.id) {
    throw ApiError.prohibido('Solo podés modificar las incidencias que reportaste');
  }
  if (incidencia.estado !== 'pendiente') {
    throw ApiError.prohibido('Solo se pueden modificar incidencias en estado pendiente');
  }

  const datos = validarIncidencia(req.body);
  await verificarCategoria(datos.categoriaId);

  const actualizada = await Incidencia.actualizarSiPendiente(id, datos);
  if (!actualizada) {
    throw ApiError.conflicto('La incidencia cambió de estado y ya no puede modificarse');
  }
  res.json(await Incidencia.buscarPorId(id));
}

/** DELETE /api/incidencias/:id — admin: cualquiera; empleado: propias y pendientes */
async function eliminar(req, res) {
  const id = validarId(req.params.id);
  const incidencia = await obtenerConPermiso(id, req.usuario);

  if (!esAdmin(req.usuario) && incidencia.estado !== 'pendiente') {
    throw ApiError.prohibido('Solo se pueden eliminar incidencias en estado pendiente');
  }

  await Incidencia.eliminar(id);
  res.status(204).end();
}

/** PATCH /api/incidencias/:id/estado — solo administradores; queda registrado en el historial */
async function cambiarEstado(req, res) {
  const id = validarId(req.params.id);
  const { estado, comentario } = validarCambioEstado(req.body);

  const estadoAnterior = await Incidencia.cambiarEstado(id, estado, req.usuario.id, comentario);
  if (estadoAnterior === null) throw ApiError.noEncontrado('La incidencia no existe');
  if (estadoAnterior === estado) {
    throw ApiError.conflicto('La incidencia ya se encuentra en ese estado');
  }

  res.json(await Incidencia.buscarPorId(id));
}

/** PATCH /api/incidencias/:id/prioridad — solo administradores */
async function cambiarPrioridad(req, res) {
  const id = validarId(req.params.id);
  const { prioridad } = validarPrioridad(req.body);

  const incidencia = await Incidencia.buscarPorId(id);
  if (!incidencia) throw ApiError.noEncontrado('La incidencia no existe');

  await Incidencia.actualizarPrioridad(id, prioridad);
  res.json(await Incidencia.buscarPorId(id));
}

/** PATCH /api/incidencias/:id/asignacion — solo administradores */
async function asignar(req, res) {
  const id = validarId(req.params.id);
  const { asignadoA } = validarAsignacion(req.body);

  const incidencia = await Incidencia.buscarPorId(id);
  if (!incidencia) throw ApiError.noEncontrado('La incidencia no existe');

  if (asignadoA !== null) {
    const tecnico = await Usuario.buscarPorId(asignadoA);
    if (!tecnico) {
      throw ApiError.solicitudInvalida('Los datos enviados no son válidos', [
        { campo: 'asignado_a', mensaje: 'El usuario a asignar no existe' },
      ]);
    }
    if (tecnico.rol !== 'administrador') {
      throw ApiError.solicitudInvalida('Los datos enviados no son válidos', [
        { campo: 'asignado_a', mensaje: 'Solo se puede asignar a un administrador (personal técnico)' },
      ]);
    }
  }

  await Incidencia.asignar(id, asignadoA);
  res.json(await Incidencia.buscarPorId(id));
}

/** GET /api/incidencias/:id/historial */
async function historial(req, res) {
  const id = validarId(req.params.id);
  await obtenerConPermiso(id, req.usuario);
  res.json(await Incidencia.obtenerHistorial(id));
}

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  eliminar,
  cambiarEstado,
  cambiarPrioridad,
  asignar,
  historial,
};
