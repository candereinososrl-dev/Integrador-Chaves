// Registro, inicio de sesión y perfil del usuario autenticado
const bcrypt = require('bcryptjs');
const ApiError = require('../utils/ApiError');
const Usuario = require('../models/usuario.model');
const { generarToken } = require('../middlewares/auth');
const { validarRegistro, validarLogin } = require('../utils/validaciones');

const RONDAS_BCRYPT = 10;
// Hash ficticio: se compara aunque el email no exista para que la respuesta
// tarde lo mismo y no se pueda deducir qué emails están registrados.
const HASH_FICTICIO = bcrypt.hashSync('contraseña-ficticia-para-comparar', RONDAS_BCRYPT);

/** POST /api/auth/registro — crea una cuenta con rol "empleado" */
async function registrar(req, res) {
  const { nombre, email, password } = validarRegistro(req.body);

  if (await Usuario.existeEmail(email)) {
    throw ApiError.conflicto('Ya existe una cuenta registrada con ese email');
  }

  const passwordHash = await bcrypt.hash(password, RONDAS_BCRYPT);
  // El rol nunca se toma del cuerpo de la petición: todo registro público es "empleado"
  const usuario = await Usuario.crear({ nombre, email, passwordHash, rol: 'empleado' });

  res.status(201).json({
    mensaje: 'Cuenta creada correctamente',
    token: generarToken(usuario),
    usuario,
  });
}

/** POST /api/auth/login */
async function login(req, res) {
  const { email, password } = validarLogin(req.body);

  const usuario = await Usuario.buscarPorEmailConPassword(email);
  const coincide = await bcrypt.compare(password, usuario ? usuario.password_hash : HASH_FICTICIO);

  if (!usuario || !coincide) {
    throw ApiError.noAutenticado('Email o contraseña incorrectos');
  }

  // eslint-disable-next-line no-unused-vars
  const { password_hash, ...usuarioPublico } = usuario;
  res.json({ token: generarToken(usuarioPublico), usuario: usuarioPublico });
}

/** GET /api/auth/perfil */
async function perfil(req, res) {
  res.json({ usuario: req.usuario });
}

module.exports = { registrar, login, perfil };
