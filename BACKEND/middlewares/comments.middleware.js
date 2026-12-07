const mongoose = require('mongoose');

const commentService = require('../services/comments.service');

const validarComentario = async (req, res, next) => {
    const datos = req.body || {};

    const body = String(datos.body || '').trim();
    const parentId = String(datos.parentId || '');

    let message = '';

    if (body === '') {
        message = 'Escribe un comentario';
    } else if (body.length > 1000) {
        message = 'El comentario no puede tener más de 1000 caracteres';
    } else if (parentId !== '' && !mongoose.isValidObjectId(parentId)) {
        message = 'El comentario que quieres responder no es válido';
    }

    try {
        if (message === '' && parentId !== '') {
            const comentario = await commentService.obtenerComentarioPorId(parentId);

            if (!comentario || comentario.status === 'hidden' || comentario.authorId.status === 'inactive') {
                message = 'El comentario que quieres responder no está disponible';
            } else if (String(comentario.postId._id) !== String(req.publicacion._id)) {
                message = 'El comentario que quieres responder es de otra publicación';
            } else if (comentario.parentId) {
                message = 'No se puede responder a una respuesta';
            }
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'No se pudo revisar el comentario'
        });
    }

    if (message !== '') {
        return res.status(400).json({
            success: false,
            message: message
        });
    }

    req.body = { body, parentId: parentId || null };

    next();
};

// solo el autor de la publicación o el admin pueden ocultar un comentario
const verificarModerador = async (req, res, next) => {
    try {
        let comentario = null;

        if (mongoose.isValidObjectId(req.params.id)) {
            comentario = await commentService.obtenerComentarioPorId(req.params.id);
        }

        if (!comentario) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró el comentario'
            });
        }

        const usuario = req.session.usuario;
        const esAutor = String(comentario.postId.authorId) === String(usuario.id);

        if (!esAutor && usuario.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Solo puedes moderar los comentarios de tus publicaciones'
            });
        }

        next();

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener el comentario'
        });
    }
};

// solo quien escribió el comentario puede eliminarlo
const verificarAutorComentario = async (req, res, next) => {
    try {
        let comentario = null;

        if (mongoose.isValidObjectId(req.params.id)) {
            comentario = await commentService.obtenerComentarioPorId(req.params.id);
        }

        if (!comentario) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró el comentario'
            });
        }

        if (String(comentario.authorId._id) !== String(req.session.usuario.id)) {
            return res.status(403).json({
                success: false,
                message: 'Solo puedes eliminar tus propios comentarios'
            });
        }

        next();

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener el comentario'
        });
    }
};

const validarEstado = (req, res, next) => {
    const datos = req.body || {};

    if (datos.status !== 'visible' && datos.status !== 'hidden') {
        return res.status(400).json({
            success: false,
            message: 'El estado debe ser visible o hidden'
        });
    }

    next();
};

module.exports = {
    validarComentario,
    verificarModerador,
    verificarAutorComentario,
    validarEstado
};
