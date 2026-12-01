// Acceso a datos de las tablas "incidencias" e "historial_estados"
const { pool, conTransaccion } = require('../config/db');

const SELECT_BASE = `
  SELECT i.id, i.titulo, i.descripcion, i.prioridad, i.estado,
         i.fecha_creacion, i.fecha_actualizacion,
         c.id AS categoria_id, c.nombre AS categoria_nombre,
         u.id AS usuario_id, u.nombre AS usuario_nombre, u.email AS usuario_email,
         a.id AS asignado_id, a.nombre AS asignado_nombre
    FROM incidencias i
    JOIN categorias c ON c.id = i.categoria_id
    JOIN usuarios u   ON u.id = i.usuario_id
    LEFT JOIN usuarios a ON a.id = i.asignado_a`;

const ORDEN_SQL = {
  recientes: 'i.fecha_creacion DESC, i.id DESC',
  antiguas: 'i.fecha_creacion ASC, i.id ASC',
  actualizadas: 'i.fecha_actualizacion DESC, i.id DESC',
  prioridad: "FIELD(i.prioridad, 'critica', 'alta', 'media', 'baja'), i.fecha_creacion DESC",
};

/** Convierte una fila plana de SQL en un objeto con relaciones anidadas */
function mapear(fila) {
  return {
    id: fila.id,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    prioridad: fila.prioridad,
    estado: fila.estado,
    fecha_creacion: fila.fecha_creacion,
    fecha_actualizacion: fila.fecha_actualizacion,
    categoria: { id: fila.categoria_id, nombre: fila.categoria_nombre },
    usuario: { id: fila.usuario_id, nombre: fila.usuario_nombre, email: fila.usuario_email },
    asignado: fila.asignado_id ? { id: fila.asignado_id, nombre: fila.asignado_nombre } : null,
  };
}

/** Escapa los comodines de LIKE para que se busquen literalmente */
const escaparLike = (valor) => valor.replace(/[\\%_]/g, (c) => `\\${c}`);

/**
 * Lista incidencias aplicando filtros, orden y paginación.
 * @param {object} filtros  Resultado de validarFiltros()
 * @param {object} opciones { usuarioId: restringe a las incidencias de ese usuario, usuarioActualId }
 */
async function listar(filtros, { usuarioId = null, usuarioActualId = null } = {}) {
  const condiciones = [];
  const parametros = [];

  if (usuarioId) {
    condiciones.push('i.usuario_id = ?');
    parametros.push(usuarioId);
  }
  if (filtros.busqueda) {
    const patron = `%${escaparLike(filtros.busqueda)}%`;
    const idBuscado = Number(filtros.busqueda.replace(/^#/, ''));
    if (Number.isInteger(idBuscado) && idBuscado > 0) {
      condiciones.push('(i.titulo LIKE ? OR i.descripcion LIKE ? OR i.id = ?)');
      parametros.push(patron, patron, idBuscado);
    } else {
      condiciones.push('(i.titulo LIKE ? OR i.descripcion LIKE ?)');
      parametros.push(patron, patron);
    }
  }
  if (filtros.categoriaId) {
    condiciones.push('i.categoria_id = ?');
    parametros.push(filtros.categoriaId);
  }
  if (filtros.prioridad) {
    condiciones.push('i.prioridad = ?');
    parametros.push(filtros.prioridad);
  }
  if (filtros.estado) {
    condiciones.push('i.estado = ?');
    parametros.push(filtros.estado);
  }
  if (filtros.asignado === 'sin_asignar') {
    condiciones.push('i.asignado_a IS NULL');
  } else if (filtros.asignado === 'mias') {
    condiciones.push('i.asignado_a = ?');
    parametros.push(usuarioActualId);
  } else if (filtros.asignado) {
    condiciones.push('i.asignado_a = ?');
    parametros.push(filtros.asignado);
  }

  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  const offset = (filtros.pagina - 1) * filtros.limite;

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM incidencias i ${where}`, parametros);
  const [filas] = await pool.query(
    `${SELECT_BASE} ${where} ORDER BY ${ORDEN_SQL[filtros.orden]} LIMIT ? OFFSET ?`,
    [...parametros, filtros.limite, offset],
  );

  return { datos: filas.map(mapear), total };
}

async function buscarPorId(id) {
  const [filas] = await pool.query(`${SELECT_BASE} WHERE i.id = ?`, [id]);
  return filas[0] ? mapear(filas[0]) : null;
}

/** Crea la incidencia y registra el estado inicial en el historial (en una transacción) */
async function crear({ titulo, descripcion, categoriaId, prioridad }, usuarioId) {
  const id = await conTransaccion(async (conexion) => {
    const [resultado] = await conexion.query(
      `INSERT INTO incidencias (titulo, descripcion, categoria_id, prioridad, estado, usuario_id)
       VALUES (?, ?, ?, ?, 'pendiente', ?)`,
      [titulo, descripcion, categoriaId, prioridad, usuarioId],
    );
    await conexion.query(
      `INSERT INTO historial_estados (incidencia_id, usuario_id, estado_anterior, estado_nuevo, comentario)
       VALUES (?, ?, NULL, 'pendiente', 'Incidencia creada')`,
      [resultado.insertId, usuarioId],
    );
    return resultado.insertId;
  });
  return buscarPorId(id);
}

/**
 * Actualiza los datos de una incidencia, solo si sigue pendiente.
 * Devuelve false si no se actualizó (por ejemplo, si cambió de estado mientras tanto).
 */
async function actualizarSiPendiente(id, { titulo, descripcion, categoriaId, prioridad }) {
  const [resultado] = await pool.query(
    `UPDATE incidencias
        SET titulo = ?, descripcion = ?, categoria_id = ?, prioridad = ?
      WHERE id = ? AND estado = 'pendiente'`,
    [titulo, descripcion, categoriaId, prioridad, id],
  );
  return resultado.affectedRows > 0;
}

/**
 * Cambia el estado y registra el cambio en el historial dentro de una transacción.
 * Devuelve el estado anterior, o null si la incidencia no existe.
 */
async function cambiarEstado(id, estadoNuevo, usuarioId, comentario) {
  return conTransaccion(async (conexion) => {
    // FOR UPDATE bloquea la fila para evitar cambios simultáneos
    const [filas] = await conexion.query('SELECT estado FROM incidencias WHERE id = ? FOR UPDATE', [id]);
    if (filas.length === 0) return null;

    const estadoAnterior = filas[0].estado;
    if (estadoAnterior === estadoNuevo) return estadoAnterior;

    await conexion.query('UPDATE incidencias SET estado = ? WHERE id = ?', [estadoNuevo, id]);
    await conexion.query(
      `INSERT INTO historial_estados (incidencia_id, usuario_id, estado_anterior, estado_nuevo, comentario)
       VALUES (?, ?, ?, ?, ?)`,
      [id, usuarioId, estadoAnterior, estadoNuevo, comentario],
    );
    return estadoAnterior;
  });
}

async function actualizarPrioridad(id, prioridad) {
  await pool.query('UPDATE incidencias SET prioridad = ? WHERE id = ?', [prioridad, id]);
}

async function asignar(id, asignadoA) {
  await pool.query('UPDATE incidencias SET asignado_a = ? WHERE id = ?', [asignadoA, id]);
}

async function eliminar(id) {
  const [resultado] = await pool.query('DELETE FROM incidencias WHERE id = ?', [id]);
  return resultado.affectedRows > 0;
}

async function obtenerHistorial(incidenciaId) {
  const [filas] = await pool.query(
    `SELECT h.id, h.estado_anterior, h.estado_nuevo, h.comentario, h.fecha,
            u.id AS usuario_id, u.nombre AS usuario_nombre, u.rol AS usuario_rol
       FROM historial_estados h
       JOIN usuarios u ON u.id = h.usuario_id
      WHERE h.incidencia_id = ?
      ORDER BY h.fecha ASC, h.id ASC`,
    [incidenciaId],
  );
  return filas.map((fila) => ({
    id: fila.id,
    estado_anterior: fila.estado_anterior,
    estado_nuevo: fila.estado_nuevo,
    comentario: fila.comentario,
    fecha: fila.fecha,
    usuario: { id: fila.usuario_id, nombre: fila.usuario_nombre, rol: fila.usuario_rol },
  }));
}

module.exports = {
  listar,
  buscarPorId,
  crear,
  actualizarSiPendiente,
  cambiarEstado,
  actualizarPrioridad,
  asignar,
  eliminar,
  obtenerHistorial,
};
