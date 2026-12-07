const mongoose = require('mongoose');

const reportService = require('../services/reports.service');
const postService = require('../services/posts.service');
const commentService = require('../services/comments.service');

const validarReporte = async (req, res, next) => {
    const datos = req.body || {};

    const targetType = String(datos.targetType || '');
    const targetId = String(datos.targetId || '');
    const reason = String(datos.reason || '').trim();

    let message = '';

    if (targetType !== 'post' && targetType !== 'comment') {
        message = 'Solo se pueden reportar publicaciones (post) o comentarios (comment)';
    } else if (reason.length < 5 || reason.length > 300) {
        message = 'El motivo debe tener entre 5 y 300 caracteres';
    }

    if (message !== '') {
        return res.status(400).json({
            success: false,
            message: message
        });
    }

    try {
        let contenido = null;

        if (mongoose.isValidObjectId(targetId)) {
            if (targetType === 'post') {
                contenido = await postService.obtenerPublicacionPublicada(targetId);
            } else {
                contenido = await commentService.obtenerComentarioPorId(targetId);
            }
        }

        if (!contenido || contenido.status === 'hidden') {
            return res.status(404).json({
                success: false,
                message: 'No se encontró lo que quieres reportar'
            });
        }

        req.body = { targetType, targetId, reason };

        next();

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo revisar lo que quieres reportar'
        });
    }
};

const verificarPendiente = async (req, res, next) => {
    try {
        let reporte = null;

        if (mongoose.isValidObjectId(req.params.id)) {
            reporte = await reportService.obtenerReportePorId(req.params.id);
        }

        if (!reporte) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró el reporte'
            });
        }

        if (reporte.status !== 'pending') {
            return res.status(409).json({
                success: false,
                message: 'Este reporte ya fue revisado'
            });
        }

        req.reporte = reporte;

        next();

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener el reporte'
        });
    }
};

const validarEstado = (req, res, next) => {
    const datos = req.body || {};

    if (datos.status !== 'resolved' && datos.status !== 'dismissed') {
        return res.status(400).json({
            success: false,
            message: 'El estado debe ser resolved o dismissed'
        });
    }

    next();
};

module.exports = {
    validarReporte,
    verificarPendiente,
    validarEstado
};
