// Configuración de la aplicación Express (middlewares y rutas)
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const config = require('./config/env');
const { pool } = require('./config/db');
const { rutaNoEncontrada, manejadorErrores } = require('./middlewares/errores');

const app = express();

// Cabeceras de seguridad HTTP
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: { upgradeInsecureRequests: null }, // permite usar http en desarrollo
    },
  }),
);

// CORS: solo necesario si el frontend se sirve desde otro origen
app.use(
  cors({
    origin(origen, callback) {
      callback(null, !origen || config.corsOrigenes.includes(origen));
    },
  }),
);

// Interpreta cuerpos JSON (con un límite de tamaño)
app.use(express.json({ limit: '100kb' }));

// ---------- API REST ----------
app.get('/api/salud', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ estado: 'ok', baseDeDatos: 'conectada', fecha: new Date().toISOString() });
});

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/incidencias', require('./routes/incidencias.routes'));
app.use('/api/categorias', require('./routes/categorias.routes'));
app.use('/api/estadisticas', require('./routes/estadisticas.routes'));
app.use('/api/usuarios', require('./routes/usuarios.routes'));

// Cualquier otra ruta /api inexistente → 404 en JSON
app.use('/api', rutaNoEncontrada);

// ---------- Frontend Vue (compilado con "npm run build" en /frontend) ----------
const carpetaFrontend = path.join(__dirname, '..', '..', 'frontend', 'dist');
const indexFrontend = path.join(carpetaFrontend, 'index.html');

app.use(express.static(carpetaFrontend));

// Vue Router usa el modo "history": cualquier otra ruta GET devuelve index.html
// y es el router del frontend el que decide qué pantalla mostrar.
app.get('/{*ruta}', (req, res) => {
  if (fs.existsSync(indexFrontend)) return res.sendFile(indexFrontend);
  res
    .status(503)
    .type('html')
    .send(
      '<h1>El frontend no está compilado</h1>' +
        '<p>Ejecutá <code>npm run build</code> dentro de la carpeta <code>frontend</code>, ' +
        'o usá <code>npm run dev</code> en esa carpeta y abrí <a href="http://localhost:5173">http://localhost:5173</a>.</p>',
    );
});

// Manejo centralizado de errores (siempre al final)
app.use(manejadorErrores);

module.exports = app;
