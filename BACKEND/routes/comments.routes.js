const express = require('express');

const router = express.Router();

const commentController = require('../controllers/comments.controller');
const commentMiddleware = require('../middlewares/comments.middleware');
const postMiddleware = require('../middlewares/posts.middleware');
const authMiddleware = require('../middlewares/auth.middleware');

// publico
router.get('/post/:id', postMiddleware.verificarPublicada, commentController.obtenerComentariosPorPublicacion);

// requiere login
router.get('/me', authMiddleware.verificarSesion, commentController.obtenerMisComentarios);
router.get('/written', authMiddleware.verificarSesion, commentController.obtenerComentariosEscritos);
router.post('/post/:id', authMiddleware.verificarSesion, postMiddleware.verificarPublicada, commentMiddleware.validarComentario, commentController.crearComentario);
router.put('/:id/status', authMiddleware.verificarSesion, commentMiddleware.verificarModerador, commentMiddleware.validarEstado, commentController.cambiarEstado);
router.delete('/:id', authMiddleware.verificarSesion, commentMiddleware.verificarAutorComentario, commentController.eliminarComentario);

// admin
router.get('/all', authMiddleware.verificarSesion, authMiddleware.verificarAdmin, commentController.obtenerComentarios);

module.exports = router;
