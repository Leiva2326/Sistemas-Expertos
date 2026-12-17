const express = require('express');

const router = express.Router();

const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.post('/register', authMiddleware.validarRegistro, authController.registrarUsuario);
router.post('/login', authMiddleware.validarLogin, authController.iniciarSesion);
router.post('/google', authMiddleware.validarGoogle, authController.iniciarSesionConGoogle);
router.post('/verify-email', authMiddleware.validarVerificacion, authController.verificarCorreo);
router.post('/resend-verification', authMiddleware.validarCorreo, authController.reenviarVerificacion);
router.post('/forgot-password', authMiddleware.validarCorreo, authController.solicitarCodigo);
router.post('/reset-password', authMiddleware.validarRestablecer, authController.restablecerPassword);
router.put('/change-password', authMiddleware.verificarSesion, authMiddleware.validarCambioPassword, authController.cambiarPassword);
router.get('/me', authMiddleware.verificarSesion, authController.obtenerSesion);
router.post('/logout', authMiddleware.verificarSesion, authController.cerrarSesion);

module.exports = router;
