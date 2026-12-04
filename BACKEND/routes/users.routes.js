const express = require('express');

const router = express.Router();

const userController = require('../controllers/users.controller');
const userMiddleware = require('../middlewares/users.middleware');
const authMiddleware = require('../middlewares/auth.middleware');

// Para todos
router.get('/profile/:username', userController.obtenerPerfil);

// Con sesión iniciada
router.put('/me', authMiddleware.verificarSesion, userMiddleware.validarPerfil, userController.actualizarMiPerfil);

// Para el admin
router.get('/all', authMiddleware.verificarSesion, authMiddleware.verificarAdmin, userController.obtenerUsuarios);
router.put('/:id/status', authMiddleware.verificarSesion, authMiddleware.verificarAdmin, userMiddleware.validarId, userMiddleware.verificarOtraCuenta, userMiddleware.validarEstado, userController.cambiarEstado);
router.put('/:id/role', authMiddleware.verificarSesion, authMiddleware.verificarAdmin, userMiddleware.validarId, userMiddleware.verificarOtraCuenta, userMiddleware.validarRol, userController.cambiarRol);

module.exports = router;
