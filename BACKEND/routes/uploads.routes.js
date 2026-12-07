const express = require('express');

const router = express.Router();

const uploadController = require('../controllers/uploads.controller');
const uploadMiddleware = require('../middlewares/uploads.middleware');
const authMiddleware = require('../middlewares/auth.middleware');

router.post('/', authMiddleware.verificarSesion, uploadMiddleware.subirImagen, uploadController.subirImagen);

module.exports = router;
