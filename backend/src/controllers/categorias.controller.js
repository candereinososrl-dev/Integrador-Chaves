// CRUD de categorías (lectura para todos, escritura solo administradores)
const ApiError = require('../utils/ApiError');
const Categoria = require('../models/categoria.model');
const { validarId, validarCategoria } = require('../utils/validaciones');

/** Traduce el error de nombre duplicado de MySQL a un 409 con un mensaje claro */
function nombreDuplicado(error) {
  if (error.code === 'ER_DUP_ENTRY') return ApiError.conflicto('Ya existe una categoría con ese nombre');
  return error;
}

/** GET /api/categorias */
async function listar(req, res) {
  res.json(await Categoria.listar());
}

/** POST /api/categorias */
async function crear(req, res) {
  const datos = validarCategoria(req.body);
  const categoria = await Categoria.crear(datos).catch((error) => {
    throw nombreDuplicado(error);
  });
  res.status(201).location(`/api/categorias/${categoria.id}`).json(categoria);
}

/** PUT /api/categorias/:id */
async function actualizar(req, res) {
  const id = validarId(req.params.id);
  const datos = validarCategoria(req.body);

  if (!(await Categoria.buscarPorId(id))) throw ApiError.noEncontrado('La categoría no existe');
  const categoria = await Categoria.actualizar(id, datos).catch((error) => {
    throw nombreDuplicado(error);
  });
  res.json(categoria);
}

/** DELETE /api/categorias/:id — no se permite si tiene incidencias asociadas */
async function eliminar(req, res) {
  const id = validarId(req.params.id);

  if (!(await Categoria.buscarPorId(id))) throw ApiError.noEncontrado('La categoría no existe');

  const enUso = await Categoria.contarIncidencias(id);
  if (enUso > 0) {
    throw ApiError.conflicto(`No se puede eliminar: la categoría tiene ${enUso} incidencia(s) asociada(s)`);
  }

  await Categoria.eliminar(id);
  res.status(204).end();
}

module.exports = { listar, crear, actualizar, eliminar };
