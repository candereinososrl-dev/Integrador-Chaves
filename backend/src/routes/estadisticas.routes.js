const { Router } = require('express');
const controlador = require('../controllers/estadisticas.controller');
const { autenticar } = require('../middlewares/auth');

const router = Router();

router.get('/', autenticar, controlador.obtener);

module.exports = router;
