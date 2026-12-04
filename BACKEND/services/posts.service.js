const Post = require('../models/Post');
const slugService = require('./slug.service');

const obtenerMisPublicaciones = async (idUsuario) => {
    const publicaciones = await Post.find({ authorId: idUsuario })
        .populate('categoryId', 'name slug')
        .sort({ updatedAt: -1 });

    return publicaciones;
};

const obtenerPublicacionPorId = async (id) => {
    const publicacion = await Post.findOne({ _id: id });

    return publicacion;
};

const crearPublicacion = async (idUsuario, idBlog, datosPublicacion) => {
    const codigo = Math.random().toString(36).slice(2, 6);

    const nuevaPublicacion = await Post.create({
        blogId: idBlog,
        authorId: idUsuario,
        title: datosPublicacion.title,
        slug: slugService.crearSlug(datosPublicacion.title) + '-' + codigo,
        excerpt: datosPublicacion.excerpt,
        content: datosPublicacion.content,
        coverUrl: datosPublicacion.coverUrl,
        categoryId: datosPublicacion.categoryId,
        tags: datosPublicacion.tags,
        status: datosPublicacion.status,
        publishedAt: datosPublicacion.status === 'published' ? new Date() : null
    });

    return nuevaPublicacion;
};

const actualizarPublicacion = async (publicacion, datosPublicacion) => {
    publicacion.title = datosPublicacion.title;
    publicacion.excerpt = datosPublicacion.excerpt;
    publicacion.content = datosPublicacion.content;
    publicacion.coverUrl = datosPublicacion.coverUrl;
    publicacion.categoryId = datosPublicacion.categoryId;
    publicacion.tags = datosPublicacion.tags;

    const publicacionActualizada = await cambiarEstado(publicacion, datosPublicacion.status);

    return publicacionActualizada;
};

const cambiarEstado = async (publicacion, status) => {
    publicacion.status = status;
    if (status === 'published' && !publicacion.publishedAt) {
        publicacion.publishedAt = new Date();
    }

    const publicacionActualizada = await publicacion.save();

    return publicacionActualizada;
};

module.exports = {
    obtenerMisPublicaciones,
    obtenerPublicacionPorId,
    crearPublicacion,
    actualizarPublicacion,
    cambiarEstado
};
