const express = require('express');

const router = express.Router();

const blogController = require('../controllers/blogs.controller');
const blogMiddleware = require('../middlewares/blogs.middleware');
const authMiddleware = require('../middlewares/auth.middleware');

// con login
router.get('/me', authMiddleware.verificarSesion, blogController.obtenerMiBlog);
router.post('/', authMiddleware.verificarSesion, blogMiddleware.validarBlog, blogController.crearBlog);
router.put('/me', authMiddleware.verificarSesion, blogMiddleware.validarBlog, blogController.actualizarMiBlog);

// para el admin 
router.get('/all', authMiddleware.verificarSesion, authMiddleware.verificarAdmin, blogController.obtenerBlogs);
router.put('/:id/status', authMiddleware.verificarSesion, authMiddleware.verificarAdmin, blogMiddleware.validarId, blogMiddleware.validarEstado, blogController.cambiarEstado);

// se muestra para todos los roles
router.get('/', blogController.obtenerBlogsActivos);
router.get('/:slug', blogController.obtenerBlogPorSlug);

module.exports = router;
