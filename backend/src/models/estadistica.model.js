// Consultas de agregación para el panel de estadísticas
const { pool } = require('../config/db');
const { ESTADOS, PRIORIDADES } = require('../utils/constantes');

/** Crea un objeto { clave: 0 } para cada valor posible (así siempre aparecen todos) */
const ceros = (claves) => Object.fromEntries(claves.map((clave) => [clave, 0]));

/**
 * Obtiene las estadísticas de incidencias.
 * @param {number|null} usuarioId Si se indica, solo se cuentan las incidencias de ese usuario.
 */
async function obtener(usuarioId = null) {
  const filtro = usuarioId ? 'WHERE i.usuario_id = ?' : '';
  const parametros = usuarioId ? [usuarioId] : [];

  const [porEstadoYPrioridad] = await pool.query(
    `SELECT i.estado, i.prioridad, COUNT(*) AS cantidad
       FROM incidencias i ${filtro}
      GROUP BY i.estado, i.prioridad`,
    parametros,
  );

  const [porCategoria] = await pool.query(
    `SELECT c.id, c.nombre, COUNT(i.id) AS cantidad
       FROM categorias c
       LEFT JOIN incidencias i ON i.categoria_id = c.id ${usuarioId ? 'AND i.usuario_id = ?' : ''}
      GROUP BY c.id, c.nombre
      ORDER BY cantidad DESC, c.nombre ASC`,
    parametros,
  );

  // Tiempo promedio (en minutos) desde la creación hasta la última resolución
  const [[{ minutos }]] = await pool.query(
    `SELECT AVG(TIMESTAMPDIFF(MINUTE, i.fecha_creacion, r.fecha_resolucion)) AS minutos
       FROM incidencias i
       JOIN (SELECT incidencia_id, MAX(fecha) AS fecha_resolucion
               FROM historial_estados
              WHERE estado_nuevo = 'resuelta'
              GROUP BY incidencia_id) r ON r.incidencia_id = i.id
      WHERE i.estado = 'resuelta' ${usuarioId ? 'AND i.usuario_id = ?' : ''}`,
    parametros,
  );

  const [[{ sinAsignar }]] = await pool.query(
    `SELECT COUNT(*) AS sinAsignar FROM incidencias i
      WHERE i.asignado_a IS NULL AND i.estado <> 'resuelta' ${usuarioId ? 'AND i.usuario_id = ?' : ''}`,
    parametros,
  );

  // Armado de los totales a partir de la tabla cruzada estado x prioridad
  const porEstado = ceros(ESTADOS);
  const porPrioridad = ceros(PRIORIDADES);
  const matriz = Object.fromEntries(ESTADOS.map((estado) => [estado, ceros(PRIORIDADES)]));
  let total = 0;

  for (const fila of porEstadoYPrioridad) {
    const cantidad = Number(fila.cantidad);
    porEstado[fila.estado] += cantidad;
    porPrioridad[fila.prioridad] += cantidad;
    matriz[fila.estado][fila.prioridad] = cantidad;
    total += cantidad;
  }

  const porcentajeResueltas = total > 0 ? Math.round((porEstado.resuelta / total) * 1000) / 10 : 0;

  return {
    total,
    porEstado,
    porPrioridad,
    porEstadoYPrioridad: matriz,
    porCategoria: porCategoria.map((c) => ({ id: c.id, nombre: c.nombre, cantidad: Number(c.cantidad) })),
    porcentajeResueltas,
    abiertasSinAsignar: Number(sinAsignar),
    tiempoPromedioResolucionHoras: minutos === null ? null : Math.round((Number(minutos) / 60) * 10) / 10,
  };
}

module.exports = { obtener };
