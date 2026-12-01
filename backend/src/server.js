// Punto de entrada: verifica la base de datos y levanta el servidor HTTP
const config = require('./config/env');
const app = require('./app');
const { pool } = require('./config/db');

async function iniciar() {
  try {
    await pool.query('SELECT 1');
    console.log(`✅ Conectado a MySQL (${config.db.host}:${config.db.port}/${config.db.database})`);
  } catch (error) {
    console.error('❌ No se pudo conectar a la base de datos:', error.message);
    console.error('   Revisá las variables DB_* del archivo .env y que MySQL esté iniciado.');
    console.error('   Si la base todavía no existe, ejecutá: npm run db:init');
    process.exit(1);
  }

  app.listen(config.puerto, () => {
    console.log(`🚀 Servidor escuchando en http://localhost:${config.puerto}`);
    console.log(`   API REST disponible en http://localhost:${config.puerto}/api`);
  });
}

iniciar();
