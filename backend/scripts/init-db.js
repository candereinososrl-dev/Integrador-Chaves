// Crea la base de datos (si no existe), sus tablas y carga los datos de prueba.
//   npm run db:init              → esquema + datos de prueba
//   npm run db:init -- --sin-datos → solo el esquema
// ATENCIÓN: borra y vuelve a crear las tablas existentes.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const config = require('../src/config/env');

const carpetaDb = path.join(__dirname, '..', '..', 'database');
const sinDatos = process.argv.includes('--sin-datos');

async function main() {
  const conexion = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  try {
    const nombre = conexion.escapeId(config.db.database);
    await conexion.query(`CREATE DATABASE IF NOT EXISTS ${nombre} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conexion.query(`USE ${nombre}`);
    console.log(`📦 Base de datos "${config.db.database}" lista`);

    await conexion.query(fs.readFileSync(path.join(carpetaDb, 'schema.sql'), 'utf8'));
    console.log('✅ Tablas creadas (schema.sql)');

    if (!sinDatos) {
      await conexion.query(fs.readFileSync(path.join(carpetaDb, 'seed.sql'), 'utf8'));
      console.log('✅ Datos de prueba cargados (seed.sql)');
    }
  } finally {
    await conexion.end();
  }
}

main().catch((error) => {
  console.error('❌ Error al inicializar la base de datos:', error.message);
  process.exit(1);
});
