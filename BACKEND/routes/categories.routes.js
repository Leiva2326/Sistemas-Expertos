const express = require('express');

const router = express.Router();

const categoryController = require('../controllers/categories.controller');
const categoryMiddleware = require('../middlewares/categories.middleware');
const authMiddleware = require('../middlewares/auth.middleware');

router.get('/', categoryController.obtenerCategoriasActivas);

// Rutas para el admin
router.use(authMiddleware.verificarSesion, authMiddleware.verificarAdmin);
router.get('/all', categoryController.obtenerCategorias);
router.get('/:id', categoryMiddleware.validarId, categoryController.obtenerCategoriaPorId);
router.post('/', categoryMiddleware.validarCategoria, categoryController.crearCategoria);
router.put('/:id', categoryMiddleware.validarId, categoryMiddleware.validarCategoria, categoryController.actualizarCategoria);
router.put('/:id/status', categoryMiddleware.validarId, categoryMiddleware.validarEstado, categoryController.cambiarEstado);
router.delete('/:id', categoryMiddleware.validarId, categoryController.eliminarCategoria);

module.exports = router;
