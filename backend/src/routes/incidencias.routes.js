const { Router } = require('express');
const controlador = require('../controllers/incidencias.controller');
const { autenticar, autorizar } = require('../middlewares/auth');

const router = Router();
const soloAdmin = autorizar('administrador');

// Todas las rutas de incidencias requieren estar autenticado
router.use(autenticar);

router.get('/', controlador.listar);
router.post('/', controlador.crear);
router.get('/:id', controlador.obtener);
router.put('/:id', controlador.actualizar);
router.delete('/:id', controlador.eliminar);
router.get('/:id/historial', controlador.historial);

// Gestión exclusiva de administradores
router.patch('/:id/estado', soloAdmin, controlador.cambiarEstado);
router.patch('/:id/prioridad', soloAdmin, controlador.cambiarPrioridad);
router.patch('/:id/asignacion', soloAdmin, controlador.asignar);

module.exports = router;
