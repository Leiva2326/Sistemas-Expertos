const express = require('express');

const router = express.Router();

const reactionController = require('../controllers/reactions.controller');
const postMiddleware = require('../middlewares/posts.middleware');
const authMiddleware = require('../middlewares/auth.middleware');

// publico
router.get('/post/:id', postMiddleware.verificarPublicada, reactionController.obtenerMeGusta);

// login
router.post('/post/:id', authMiddleware.verificarSesion, postMiddleware.verificarPublicada, reactionController.cambiarMeGusta);

module.exports = router;
