const express = require('express');

const router = express.Router();

const postController = require('../controllers/posts.controller');
const postMiddleware = require('../middlewares/posts.middleware');
const authMiddleware = require('../middlewares/auth.middleware');

// Con sesión iniciada
router.get('/me', authMiddleware.verificarSesion, postController.obtenerMisPublicaciones);
router.get('/me/:id', authMiddleware.verificarSesion, postMiddleware.verificarAutor, postController.obtenerMiPublicacion);
router.post('/', authMiddleware.verificarSesion, postMiddleware.validarPublicacion, postController.crearPublicacion);
router.put('/:id', authMiddleware.verificarSesion, postMiddleware.verificarAutor, postMiddleware.verificarNoOculta, postMiddleware.validarPublicacion, postController.actualizarPublicacion);
router.put('/:id/status', authMiddleware.verificarSesion, postMiddleware.verificarAutor, postMiddleware.verificarNoOculta, postMiddleware.validarEstado, postController.cambiarEstado);

module.exports = router;
