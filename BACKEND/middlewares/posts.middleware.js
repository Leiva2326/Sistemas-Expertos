const mongoose = require('mongoose');

const postService = require('../services/posts.service');
const categoryService = require('../services/categories.service');
const slugService = require('../services/slug.service');

// Busca la publicación y revisa que sea de la persona que inició sesión
const verificarAutor = async (req, res, next) => {
    try {
        let publicacion = null;

        if (mongoose.isValidObjectId(req.params.id)) {
            publicacion = await postService.obtenerPublicacionPorId(req.params.id);
        }

        if (!publicacion) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró la publicación'
            });
        }

        if (publicacion.authorId.toString() !== req.session.usuario.id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'No puedes usar publicaciones de otra persona'
            });
        }

        req.publicacion = publicacion;

        next();

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener la publicación'
        });
    }
};

// Solo se puede comentar o dar "me gusta" en lo que está publicado
const verificarPublicada = async (req, res, next) => {
    try {
        let publicacion = null;

        if (mongoose.isValidObjectId(req.params.id)) {
            publicacion = await postService.obtenerPublicacionPublicada(req.params.id);
        }

        if (!publicacion) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró la publicación'
            });
        }

        req.publicacion = publicacion;

        next();

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener la publicación'
        });
    }
};

const verificarNoOculta = (req, res, next) => {
    if (req.publicacion.status === 'hidden') {
        return res.status(403).json({
            success: false,
            message: 'El administrador ocultó esta publicación'
        });
    }

    next();
};

const separarEtiquetas = (texto) => {
    const etiquetas = [];

    for (let etiqueta of texto.split(',')) {
        etiqueta = etiqueta.replaceAll('#', '').trim().toLowerCase();

        if (etiqueta !== '' && !etiquetas.includes(etiqueta)) {
            etiquetas.push(etiqueta);
        }
    }

    return etiquetas;
};

const validarPublicacion = async (req, res, next) => {
    const datos = req.body || {};

    const title = String(datos.title || '').trim();
    const excerpt = String(datos.excerpt || '').trim();
    const content = String(datos.content || '').trim();
    const coverUrl = String(datos.coverUrl || '').trim();
    const categoryId = String(datos.categoryId || '');
    const tags = separarEtiquetas(String(datos.tags || ''));
    const status = datos.status || 'draft';

    let message = '';

    if (status !== 'draft' && status !== 'published') {
        message = 'El estado debe ser draft o published';
    } else if (slugService.crearSlug(title) === '') {
        message = 'Escribe un título';
    } else if (title.length > 120) {
        message = 'El título no puede tener más de 120 caracteres';
    } else if (excerpt.length > 300) {
        message = 'La mini descripción no puede tener más de 300 caracteres';
    } else if (status === 'published' && content.length < 50) {
        message = 'El contenido debe tener al menos 50 caracteres para publicar';
    } else if (status === 'published' && categoryId === '') {
        message = 'Elige una categoría para publicar';
    } else if (categoryId !== '' && !mongoose.isValidObjectId(categoryId)) {
        message = 'La categoría no es válida';
    }

    try {
        if (message === '' && categoryId !== '') {
            const categoria = await categoryService.obtenerCategoriaPorId(categoryId);
            // si se desactivó una categoría que ya estaba en un post, de igual manera se queda 
            const yaLaTenia = req.publicacion && String(req.publicacion.categoryId) === categoryId;

            if (!categoria || (categoria.status === 'inactive' && !yaLaTenia)) {
                message = 'La categoría no está disponible';
            }
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'No se pudo revisar la categoría'
        });
    }

    if (message !== '') {
        return res.status(400).json({
            success: false,
            message: message
        });
    }

    req.body = { title, excerpt, content, coverUrl, categoryId: categoryId || null, tags, status };

    next();
};

const validarEstado = (req, res, next) => {
    const datos = req.body || {};
    const publicacion = req.publicacion;

    let message = '';

    if (datos.status !== 'draft' && datos.status !== 'published' && datos.status !== 'archived') {
        message = 'El estado debe ser draft, published o archived';
    } else if (datos.status === 'published' && (!publicacion.content || publicacion.content.length < 50)) {
        message = 'El contenido debe tener al menos 50 caracteres para publicar';
    } else if (datos.status === 'published' && !publicacion.categoryId) {
        message = 'Elige una categoría para publicar';
    }

    if (message !== '') {
        return res.status(400).json({
            success: false,
            message: message
        });
    }

    next();
};

// para que el admin oculte o restaure una publicación
const validarModeracion = async (req, res, next) => {
    const datos = req.body || {};

    if (datos.status !== 'hidden' && datos.status !== 'published') {
        return res.status(400).json({
            success: false,
            message: 'El estado debe ser hidden o published'
        });
    }

    try {
        let publicacion = null;

        if (mongoose.isValidObjectId(req.params.id)) {
            publicacion = await postService.obtenerPublicacionPorId(req.params.id);
        }

        if (!publicacion || publicacion.status === 'draft' || publicacion.status === 'archived') {
            return res.status(404).json({
                success: false,
                message: 'No se encontró la publicación'
            });
        }

        req.publicacion = publicacion;

        next();

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener la publicación'
        });
    }
};

module.exports = {
    verificarAutor,
    verificarPublicada,
    verificarNoOculta,
    validarPublicacion,
    validarEstado,
    validarModeracion
};
