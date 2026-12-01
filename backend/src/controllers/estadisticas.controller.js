// Panel de estadísticas: global para administradores, propio para empleados
const Estadistica = require('../models/estadistica.model');

/** GET /api/estadisticas */
async function obtener(req, res) {
  const esAdmin = req.usuario.rol === 'administrador';
  const estadisticas = await Estadistica.obtener(esAdmin ? null : req.usuario.id);
  res.json({ alcance: esAdmin ? 'global' : 'propias', ...estadisticas });
}

module.exports = { obtener };
