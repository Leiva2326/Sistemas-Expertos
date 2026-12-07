const express = require('express');

const router = express.Router();

const reportController = require('../controllers/reports.controller');
const reportMiddleware = require('../middlewares/reports.middleware');
const authMiddleware = require('../middlewares/auth.middleware');

// Con sesión iniciada
router.post('/', authMiddleware.verificarSesion, reportMiddleware.validarReporte, reportController.crearReporte);

// Para el admin
router.get('/all', authMiddleware.verificarSesion, authMiddleware.verificarAdmin, reportController.obtenerReportes);
router.put('/:id/status', authMiddleware.verificarSesion, authMiddleware.verificarAdmin, reportMiddleware.verificarPendiente, reportMiddleware.validarEstado, reportController.cambiarEstado);

module.exports = router;
