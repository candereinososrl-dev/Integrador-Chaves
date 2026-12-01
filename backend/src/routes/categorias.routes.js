const { Router } = require('express');
const controlador = require('../controllers/categorias.controller');
const { autenticar, autorizar } = require('../middlewares/auth');

const router = Router();
const soloAdmin = autorizar('administrador');

router.use(autenticar);

router.get('/', controlador.listar);
router.post('/', soloAdmin, controlador.crear);
router.put('/:id', soloAdmin, controlador.actualizar);
router.delete('/:id', soloAdmin, controlador.eliminar);

module.exports = router;
