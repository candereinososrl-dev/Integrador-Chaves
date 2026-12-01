const { Router } = require('express');
const controlador = require('../controllers/usuarios.controller');
const { autenticar, autorizar } = require('../middlewares/auth');

const router = Router();

router.use(autenticar, autorizar('administrador'));

router.get('/', controlador.listar);
router.patch('/:id/rol', controlador.cambiarRol);

module.exports = router;
