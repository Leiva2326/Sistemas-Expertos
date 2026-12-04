const express = require('express');

const router = express.Router();

const summaryController = require('../controllers/summary.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.get('/me', authMiddleware.verificarSesion, summaryController.obtenerMiResumen);
router.get('/admin', authMiddleware.verificarSesion, authMiddleware.verificarAdmin, summaryController.obtenerResumenAdmin);

module.exports = router;
