// Pool de conexiones a MySQL usando mysql2 con soporte de promesas
const mysql = require('mysql2/promise');
const config = require('./env');

const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
});

/**
 * Ejecuta una función dentro de una transacción.
 * Si la función lanza un error se hace rollback; si no, commit.
 * @param {(conexion: import('mysql2/promise').PoolConnection) => Promise<any>} fn
 */
async function conTransaccion(fn) {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    const resultado = await fn(conexion);
    await conexion.commit();
    return resultado;
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}

module.exports = { pool, conTransaccion };
