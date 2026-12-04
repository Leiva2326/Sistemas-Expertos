const commentService = require('../services/comments.service');
const reportService = require('../services/reports.service');

const obtenerComentariosPorPublicacion = async (req, res) => {

    try {
        const comentarios = await commentService.obtenerComentariosPorPublicacion(req.publicacion._id);
        const total = await commentService.contarComentarios(req.publicacion._id);

        res.status(200).json({
            success: true,
            total: total,
            data: comentarios
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener los comentarios'
        });
    }
};

const obtenerComentarios = async (req, res) => {

    try {
        const comentarios = await commentService.obtenerComentarios();

        res.status(200).json({
            success: true,
            total: comentarios.length,
            data: comentarios
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener los comentarios'
        });
    }
};

const obtenerMisComentarios = async (req, res) => {

    try {
        const comentarios = await commentService.obtenerMisComentarios(req.session.usuario.id);

        res.status(200).json({
            success: true,
            total: comentarios.length,
            data: comentarios
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener los comentarios de tus publicaciones'
        });
    }
};

const crearComentario = async (req, res) => {

    try {
        const nuevoComentario = await commentService.crearComentario(req.session.usuario.id, req.publicacion._id, req.body);

        res.status(201).json({
            success: true,
            message: 'El comentario se ha publicado correctamente',
            data: nuevoComentario
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo publicar el comentario'
        });
    }
};

const cambiarEstado = async (req, res) => {

    try {
        const comentarioActualizado = await commentService.cambiarEstado(req.params.id, req.body.status);

        if (req.body.status === 'hidden' && req.session.usuario.role === 'admin') {
            await reportService.resolverReportes('comment', req.params.id, req.session.usuario.id);
        }

        res.status(200).json({
            success: true,
            message: 'El estado del comentario se ha actualizado correctamente',
            data: comentarioActualizado
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo cambiar el estado del comentario'
        });
    }
};

module.exports = {
    obtenerComentariosPorPublicacion,
    obtenerComentarios,
    obtenerMisComentarios,
    crearComentario,
    cambiarEstado
};
