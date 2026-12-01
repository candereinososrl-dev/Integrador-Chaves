// Acceso a datos de la tabla "categorias"
const { pool } = require('../config/db');

async function listar() {
  const [filas] = await pool.query(
    `SELECT c.id, c.nombre, c.descripcion, COUNT(i.id) AS cantidad_incidencias
       FROM categorias c
       LEFT JOIN incidencias i ON i.categoria_id = c.id
      GROUP BY c.id, c.nombre, c.descripcion
      ORDER BY c.nombre ASC`,
  );
  return filas;
}

async function buscarPorId(id) {
  const [filas] = await pool.query('SELECT id, nombre, descripcion FROM categorias WHERE id = ?', [id]);
  return filas[0] || null;
}

async function crear({ nombre, descripcion }) {
  const [resultado] = await pool.query('INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)', [nombre, descripcion]);
  return buscarPorId(resultado.insertId);
}

async function actualizar(id, { nombre, descripcion }) {
  await pool.query('UPDATE categorias SET nombre = ?, descripcion = ? WHERE id = ?', [nombre, descripcion, id]);
  return buscarPorId(id);
}

async function contarIncidencias(id) {
  const [filas] = await pool.query('SELECT COUNT(*) AS total FROM incidencias WHERE categoria_id = ?', [id]);
  return filas[0].total;
}

async function eliminar(id) {
  const [resultado] = await pool.query('DELETE FROM categorias WHERE id = ?', [id]);
  return resultado.affectedRows > 0;
}

module.exports = { listar, buscarPorId, crear, actualizar, contarIncidencias, eliminar };
