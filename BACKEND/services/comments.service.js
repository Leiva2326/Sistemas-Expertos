const Comment = require('../models/Comment');
const Post = require('../models/Post');
const Report = require('../models/Report');
const reportService = require('./reports.service');

// comentarios visibles
const obtenerComentariosPorPublicacion = async (idPublicacion) => {
    let comentarios = await Comment.find({ postId: idPublicacion, status: 'visible' })
        .populate('authorId', 'name username avatarUrl status')
        .sort({ createdAt: 1 });
    comentarios = comentarios.filter((comentario) => comentario.authorId.status === 'active');

    const resultado = [];

    for (let comentario of comentarios) {
        if (!comentario.parentId) {
            const replies = comentarios.filter((respuesta) =>
                String(respuesta.parentId) === String(comentario._id)
            );

            resultado.push({ ...comentario.toObject(), replies: replies });
        }
    }

    return resultado;
};

const contarComentarios = async (idPublicacion) => {
    const comentarios = await obtenerComentariosPorPublicacion(idPublicacion);

    let total = 0;

    for (let comentario of comentarios) {
        total = total + 1 + comentario.replies.length;
    }

    return total;
};

const obtenerComentarios = async () => {
    const comentarios = await Comment.find()
        .populate('authorId', 'name username avatarUrl')
        .populate('postId', 'title slug status')
        .sort({ createdAt: -1 });

    const resultado = [];

    for (let comentario of comentarios) {
        const reportCount = await reportService.contarReportes('comment', comentario._id);

        resultado.push({ ...comentario.toObject(), reportCount: reportCount });
    }

    return resultado;
};

const obtenerMisComentarios = async (idUsuario) => {
    const publicaciones = await Post.find({ authorId: idUsuario });
    const ids = publicaciones.map((publicacion) => publicacion._id);

    const comentarios = await Comment.find({ postId: { $in: ids } })
        .populate('authorId', 'name username avatarUrl')
        .populate('postId', 'title slug status')
        .sort({ createdAt: -1 });

    return comentarios;
};

// los que escribió el usuario, en cualquier publicación
const obtenerComentariosEscritos = async (idUsuario) => {
    const comentarios = await Comment.find({ authorId: idUsuario })
        .populate('postId', 'title slug status')
        .sort({ createdAt: -1 });

    return comentarios;
};

const obtenerComentarioPorId = async (id) => {
    const comentario = await Comment.findOne({ _id: id })
        .populate('authorId', 'status')
        .populate('postId', 'authorId');

    return comentario;
};

const crearComentario = async (idUsuario, idPublicacion, datosComentario) => {
    const nuevoComentario = await Comment.create({
        postId: idPublicacion,
        authorId: idUsuario,
        parentId: datosComentario.parentId,
        body: datosComentario.body
    });

    return nuevoComentario;
};

const cambiarEstado = async (id, status) => {
    const comentarioActualizado = await Comment.findOneAndUpdate(
        { _id: id },
        { status: status },
        { returnDocument: 'after' }
    );

    return comentarioActualizado;
};

// borra el comentario, sus respuestas y los reportes de todos ellos
const eliminarComentario = async (id) => {
    const respuestas = await Comment.find({ parentId: id });
    const ids = [id];

    for (let respuesta of respuestas) {
        ids.push(respuesta._id);
    }

    await Report.deleteMany({ targetType: 'comment', targetId: { $in: ids } });
    await Comment.deleteMany({ _id: { $in: ids } });

    return ids.length;
};

module.exports = {
    obtenerComentariosPorPublicacion,
    contarComentarios,
    obtenerComentarios,
    obtenerMisComentarios,
    obtenerComentariosEscritos,
    obtenerComentarioPorId,
    crearComentario,
    cambiarEstado,
    eliminarComentario
};
