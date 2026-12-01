// Acceso a datos de la tabla "usuarios"
const { pool, conTransaccion } = require('../config/db');

const CAMPOS_PUBLICOS = 'id, nombre, email, rol, fecha_registro';

async function buscarPorId(id) {
  const [filas] = await pool.query(`SELECT ${CAMPOS_PUBLICOS} FROM usuarios WHERE id = ?`, [id]);
  return filas[0] || null;
}

/** Devuelve el usuario incluyendo el hash de la contraseña (solo para el login) */
async function buscarPorEmailConPassword(email) {
  const [filas] = await pool.query(`SELECT ${CAMPOS_PUBLICOS}, password_hash FROM usuarios WHERE email = ?`, [email]);
  return filas[0] || null;
}

async function existeEmail(email) {
  const [filas] = await pool.query('SELECT 1 FROM usuarios WHERE email = ? LIMIT 1', [email]);
  return filas.length > 0;
}

async function crear({ nombre, email, passwordHash, rol = 'empleado' }) {
  const [resultado] = await pool.query(
    'INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)',
    [nombre, email, passwordHash, rol],
  );
  return buscarPorId(resultado.insertId);
}

async function listar({ rol } = {}) {
  const condiciones = [];
  const parametros = [];
  if (rol) {
    condiciones.push('u.rol = ?');
    parametros.push(rol);
  }
  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const [filas] = await pool.query(
    `SELECT u.id, u.nombre, u.email, u.rol, u.fecha_registro,
            (SELECT COUNT(*) FROM incidencias i WHERE i.usuario_id = u.id) AS incidencias_reportadas,
            (SELECT COUNT(*) FROM incidencias i WHERE i.asignado_a = u.id AND i.estado <> 'resuelta') AS incidencias_asignadas_abiertas
       FROM usuarios u
       ${where}
      ORDER BY u.rol DESC, u.nombre ASC`,
    parametros,
  );
  return filas;
}

async function actualizarRol(id, rol) {
  await conTransaccion(async (conexion) => {
    await conexion.query('UPDATE usuarios SET rol = ? WHERE id = ?', [rol, id]);
    // Un empleado no puede tener incidencias abiertas asignadas: se liberan
    if (rol === 'empleado') {
      await conexion.query(
        "UPDATE incidencias SET asignado_a = NULL WHERE asignado_a = ? AND estado <> 'resuelta'",
        [id],
      );
    }
  });
  return buscarPorId(id);
}

async function contarAdministradores() {
  const [filas] = await pool.query("SELECT COUNT(*) AS total FROM usuarios WHERE rol = 'administrador'");
  return filas[0].total;
}

module.exports = {
  buscarPorId,
  buscarPorEmailConPassword,
  existeEmail,
  crear,
  listar,
  actualizarRol,
  contarAdministradores,
};
