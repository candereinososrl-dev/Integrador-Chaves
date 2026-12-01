// Gestión de usuarios (solo administradores)
const ApiError = require('../utils/ApiError');
const Usuario = require('../models/usuario.model');
const { validarId, validarRol } = require('../utils/validaciones');
const { ROLES } = require('../utils/constantes');

/** GET /api/usuarios?rol=administrador */
async function listar(req, res) {
  const { rol } = req.query;
  if (rol && !ROLES.includes(rol)) {
    throw ApiError.solicitudInvalida(`El rol debe ser uno de: ${ROLES.join(', ')}`);
  }
  res.json(await Usuario.listar({ rol }));
}

/** PATCH /api/usuarios/:id/rol */
async function cambiarRol(req, res) {
  const id = validarId(req.params.id);
  const { rol } = validarRol(req.body);

  if (id === req.usuario.id) {
    throw ApiError.prohibido('No podés cambiar tu propio rol');
  }

  const usuario = await Usuario.buscarPorId(id);
  if (!usuario) throw ApiError.noEncontrado('El usuario no existe');

  res.json(await Usuario.actualizarRol(id, rol));
}

module.exports = { listar, cambiarRol };
