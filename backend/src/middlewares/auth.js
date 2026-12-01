// Middlewares de autenticación (¿quién es?) y autorización (¿puede hacerlo?)
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');
const Usuario = require('../models/usuario.model');

/**
 * Verifica el token JWT enviado en el header "Authorization: Bearer <token>".
 * Si es válido, carga el usuario desde la base de datos en req.usuario
 * (así un cambio de rol se refleja de inmediato).
 */
async function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    throw ApiError.noAutenticado('Falta el token de autenticación');
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwt.secreto);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw ApiError.noAutenticado('La sesión expiró. Iniciá sesión nuevamente');
    }
    throw ApiError.noAutenticado('Token inválido');
  }

  const usuario = await Usuario.buscarPorId(payload.id);
  if (!usuario) throw ApiError.noAutenticado('El usuario ya no existe');

  req.usuario = usuario;
  next();
}

/**
 * Restringe el acceso a los roles indicados.
 * Uso: router.get('/ruta', autenticar, autorizar('administrador'), controlador)
 */
function autorizar(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.usuario) throw ApiError.noAutenticado();
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      throw ApiError.prohibido('Esta acción solo está permitida para: ' + rolesPermitidos.join(', '));
    }
    next();
  };
}

function generarToken(usuario) {
  return jwt.sign({ id: usuario.id, rol: usuario.rol }, config.jwt.secreto, {
    expiresIn: config.jwt.expiracion,
  });
}

module.exports = { autenticar, autorizar, generarToken };
