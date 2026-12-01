// Manejo centralizado de errores y de rutas inexistentes
const config = require('../config/env');
const ApiError = require('../utils/ApiError');

/** Responde 404 para cualquier ruta de la API que no exista */
function rutaNoEncontrada(req, res, next) {
  next(ApiError.noEncontrado(`La ruta ${req.method} ${req.originalUrl} no existe`));
}

// eslint-disable-next-line no-unused-vars
function manejadorErrores(error, req, res, next) {
  // Errores controlados de la aplicación
  if (error instanceof ApiError) {
    const cuerpo = { error: error.message };
    if (error.detalles) cuerpo.detalles = error.detalles;
    return res.status(error.estado).json(cuerpo);
  }

  // JSON mal formado en el cuerpo de la petición
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'El cuerpo de la petición es demasiado grande' });
  }

  // Errores de MySQL conocidos
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Ya existe un registro con esos datos' });
  }
  if (error.code === 'ER_NO_REFERENCED_ROW_2' || error.code === 'ER_NO_REFERENCED_ROW') {
    return res.status(400).json({ error: 'Alguno de los datos relacionados no existe' });
  }
  if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.code === 'ER_ROW_IS_REFERENCED') {
    return res.status(409).json({ error: 'El registro está en uso y no puede eliminarse' });
  }
  if (['ECONNREFUSED', 'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR'].includes(error.code)) {
    console.error('Error de conexión con la base de datos:', error.message);
    return res.status(503).json({ error: 'El servicio de base de datos no está disponible' });
  }

  // Cualquier otro error: 500 sin exponer detalles internos en producción
  console.error(error);
  const cuerpo = { error: 'Error interno del servidor' };
  if (config.entorno !== 'production') cuerpo.detalle = error.message;
  return res.status(500).json(cuerpo);
}

module.exports = { rutaNoEncontrada, manejadorErrores };
