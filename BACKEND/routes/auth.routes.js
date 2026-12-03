const express = require('express');

const router = express.Router();

const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.post('/register', authMiddleware.validarRegistro, authController.registrarUsuario);

module.exports = router;
