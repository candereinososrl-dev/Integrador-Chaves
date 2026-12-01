const { Router } = require('express');
const controlador = require('../controllers/auth.controller');
const { autenticar } = require('../middlewares/auth');

const router = Router();

router.post('/registro', controlador.registrar);
router.post('/login', controlador.login);
router.get('/perfil', autenticar, controlador.perfil);

module.exports = router;
