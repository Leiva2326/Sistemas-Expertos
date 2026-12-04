const User = require('../models/User');
const Blog = require('../models/Blog');
const Post = require('../models/Post');
const Report = require('../models/Report');
const postService = require('./posts.service');
const commentService = require('./comments.service');

// lo nuevo es lo de los últimos 7 días
const obtenerFechaReciente = () => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() - 7);

    return fecha;
};

const obtenerMiResumen = async (idUsuario) => {
    const blog = await Blog.findOne({ ownerId: idUsuario }).select('name slug status');
    const publicaciones = await postService.obtenerMisPublicaciones(idUsuario);
    const comentarios = await commentService.obtenerMisComentarios(idUsuario);
    const desde = obtenerFechaReciente();

    // los comentarios propios no cuentan como nuevos
    const nuevos = comentarios.filter((comentario) =>
        comentario.createdAt >= desde && String(comentario.authorId._id) !== String(idUsuario)
    );

    let likes = 0;

    for (let publicacion of publicaciones) {
        likes = likes + publicacion.likes;
    }

    return {
        blog: blog,
        published: publicaciones.filter((publicacion) => publicacion.status === 'published').length,
        drafts: publicaciones.filter((publicacion) => publicacion.status === 'draft').length,
        archived: publicaciones.filter((publicacion) => publicacion.status === 'archived').length,
        comments: comentarios.length,
        newComments: nuevos.length,
        likes: likes,
        likedPosts: publicaciones.filter((publicacion) => publicacion.likes > 0).length
    };
};

const obtenerResumenAdmin = async () => {
    const desde = obtenerFechaReciente();
    const comentariosReportados = await Report.distinct('targetId', { targetType: 'comment', status: 'pending' });

    return {
        users: await User.countDocuments(),
        newUsers: await User.countDocuments({ createdAt: { $gte: desde } }),
        blogs: await Blog.countDocuments(),
        inactiveBlogs: await Blog.countDocuments({ status: 'inactive' }),
        posts: await Post.countDocuments({ status: { $in: ['published', 'hidden'] } }),
        hiddenPosts: await Post.countDocuments({ status: 'hidden' }),
        pendingReports: await Report.countDocuments({ status: 'pending' }),
        reportedComments: comentariosReportados.length
    };
};

module.exports = {
    obtenerMiResumen,
    obtenerResumenAdmin
};
