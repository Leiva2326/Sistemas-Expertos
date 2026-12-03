const express = require('express');

const router = express.Router();

const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.post('/register', authMiddleware.validarRegistro, authController.registrarUsuario);
router.post('/login', authMiddleware.validarLogin, authController.iniciarSesion);
router.get('/me', authMiddleware.verificarSesion, authController.obtenerSesion);
router.post('/logout', authMiddleware.verificarSesion, authController.cerrarSesion);

module.exports = router;
