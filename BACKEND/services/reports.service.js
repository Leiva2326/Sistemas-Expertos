const Report = require('../models/Report');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

// publicación o comentario que se reportó
const obtenerContenido = async (reporte) => {
    if (reporte.targetType === 'post') {
        const publicacion = await Post.findOne({ _id: reporte.targetId }).populate('authorId', 'name');

        if (!publicacion) {
            return null;
        }

        return {
            title: publicacion.title,
            authorName: publicacion.authorId.name,
            slug: publicacion.slug,
            status: publicacion.status
        };
    }

    const comentario = await Comment.findOne({ _id: reporte.targetId })
        .populate('authorId', 'name')
        .populate('postId', 'slug');

    if (!comentario) {
        return null;
    }

    return {
        title: comentario.body,
        authorName: comentario.authorId.name,
        slug: comentario.postId.slug,
        status: comentario.status
    };
};

const obtenerReportes = async () => {
    const reportes = await Report.find()
        .populate('reportedBy', 'name username')
        .sort({ createdAt: -1 });

    const resultado = [];

    for (let reporte of reportes) {
        const target = await obtenerContenido(reporte);

        resultado.push({ ...reporte.toObject(), target: target });
    }

    return resultado;
};

const obtenerReportePorId = async (id) => {
    const reporte = await Report.findOne({ _id: id });

    return reporte;
};

const contarReportes = async (targetType, targetId) => {
    const total = await Report.countDocuments({ targetType: targetType, targetId: targetId, status: 'pending' });

    return total;
};

const crearReporte = async (idUsuario, datosReporte) => {
    const nuevoReporte = await Report.create({
        targetType: datosReporte.targetType,
        targetId: datosReporte.targetId,
        reportedBy: idUsuario,
        reason: datosReporte.reason
    });

    return nuevoReporte;
};

// resuelve todos los reportes pendientes de ese contenido
const resolverReportes = async (targetType, targetId, idAdmin) => {
    await Report.updateMany(
        { targetType: targetType, targetId: targetId, status: 'pending' },
        { status: 'resolved', reviewedBy: idAdmin, reviewedAt: new Date() }
    );
};

const resolverReporte = async (reporte, idAdmin) => {
    if (reporte.targetType === 'post') {
        await Post.findOneAndUpdate({ _id: reporte.targetId, status: 'published' }, { status: 'hidden' });
    } else {
        await Comment.findOneAndUpdate({ _id: reporte.targetId }, { status: 'hidden' });
    }

    await resolverReportes(reporte.targetType, reporte.targetId, idAdmin);

    return await obtenerReportePorId(reporte._id);
};

const descartarReporte = async (reporte, idAdmin) => {
    reporte.status = 'dismissed';
    reporte.reviewedBy = idAdmin;
    reporte.reviewedAt = new Date();

    const reporteActualizado = await reporte.save();

    return reporteActualizado;
};

module.exports = {
    obtenerReportes,
    obtenerReportePorId,
    contarReportes,
    crearReporte,
    resolverReportes,
    resolverReporte,
    descartarReporte
};
