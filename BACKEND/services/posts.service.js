const Post = require('../models/Post');
const slugService = require('./slug.service');
const commentService = require('./comments.service');
const reactionService = require('./reactions.service');
const reportService = require('./reports.service');

// Agrega cuántos "me gusta" y comentarios tiene cada publicación
const agregarTotales = async (publicaciones) => {
    const resultado = [];

    for (let publicacion of publicaciones) {
        const likes = await reactionService.contarMeGusta(publicacion._id);
        const commentCount = await commentService.contarComentarios(publicacion._id);

        resultado.push({ ...publicacion.toObject(), likes: likes, commentCount: commentCount });
    }

    return resultado;
};

// Publicaciones que cualquiera puede ver: el artículo, su blog y su autor deben estar activos
const obtenerPublicaciones = async (filtros) => {
    const condiciones = { status: 'published' };
    const orden = filtros.orden === 'antiguos' ? 1 : -1;

    if (filtros.etiqueta) {
        condiciones.tags = String(filtros.etiqueta).toLowerCase();
    }

    if (Number(filtros.fecha) > 0) {
        const desde = new Date();
        desde.setDate(desde.getDate() - Number(filtros.fecha));
        condiciones.publishedAt = { $gte: desde };
    }

    let publicaciones = await Post.find(condiciones)
        .select('-content')
        .populate('blogId', 'name slug status')
        .populate('authorId', 'name username avatarUrl status')
        .populate('categoryId', 'name slug')
        .sort({ publishedAt: orden });

    publicaciones = publicaciones.filter((publicacion) =>
        publicacion.blogId.status === 'active' && publicacion.authorId.status === 'active'
    );

    if (filtros.categoria) {
        publicaciones = publicaciones.filter((publicacion) =>
            publicacion.categoryId && publicacion.categoryId.slug === filtros.categoria
        );
    }

    if (filtros.blog) {
        publicaciones = publicaciones.filter((publicacion) => publicacion.blogId.slug === filtros.blog);
    }

    if (filtros.autor) {
        publicaciones = publicaciones.filter((publicacion) => publicacion.authorId.username === filtros.autor);
    }

    if (filtros.q) {
        // crearSlug quita tildes y mayúsculas, así "copan" también encuentra "Copán"
        const busqueda = slugService.crearSlug(String(filtros.q));

        publicaciones = publicaciones.filter((publicacion) => {
            const categoria = publicacion.categoryId ? publicacion.categoryId.name : '';
            const texto = `${publicacion.title} ${publicacion.authorId.name} ${categoria} ${publicacion.tags.join(' ')}`;

            return slugService.crearSlug(texto).includes(busqueda);
        });
    }

    publicaciones = await agregarTotales(publicaciones);

    if (filtros.orden === 'populares') {
        publicaciones.sort((a, b) => b.likes - a.likes);
    } else if (filtros.orden === 'comentados') {
        publicaciones.sort((a, b) => b.commentCount - a.commentCount);
    }

    return publicaciones;
};

const obtenerPublicacionPorSlug = async (slug) => {
    const publicacion = await Post.findOne({ slug: slug, status: 'published' })
        .populate('blogId', 'name slug status')
        .populate('authorId', 'name username bio avatarUrl status')
        .populate('categoryId', 'name slug');

    if (!publicacion || publicacion.blogId.status === 'inactive' || publicacion.authorId.status === 'inactive') {
        return null;
    }

    const resultado = await agregarTotales([publicacion]);

    return resultado[0];
};

const obtenerPublicacionPublicada = async (id) => {
    const publicacion = await Post.findOne({ _id: id, status: 'published' })
        .populate('blogId', 'status')
        .populate('authorId', 'status');

    if (!publicacion || publicacion.blogId.status === 'inactive' || publicacion.authorId.status === 'inactive') {
        return null;
    }

    return publicacion;
};

const obtenerEtiquetas = async () => {
    const publicaciones = await obtenerPublicaciones({});
    const etiquetas = [];

    for (let publicacion of publicaciones) {
        for (let etiqueta of publicacion.tags) {
            if (!etiquetas.includes(etiqueta)) {
                etiquetas.push(etiqueta);
            }
        }
    }

    return etiquetas.sort();
};

const obtenerMisPublicaciones = async (idUsuario) => {
    const publicaciones = await Post.find({ authorId: idUsuario })
        .populate('categoryId', 'name slug')
        .sort({ updatedAt: -1 });

    return await agregarTotales(publicaciones);
};

// para el admin, sin borradores ni archivadas
const obtenerTodasLasPublicaciones = async () => {
    const publicaciones = await Post.find({ status: { $in: ['published', 'hidden'] } })
        .select('-content')
        .populate('blogId', 'name slug')
        .populate('authorId', 'name username')
        .populate('categoryId', 'name slug')
        .sort({ publishedAt: -1 });

    const resultado = [];

    for (let publicacion of publicaciones) {
        const reportCount = await reportService.contarReportes('post', publicacion._id);

        resultado.push({ ...publicacion.toObject(), reportCount: reportCount });
    }

    return resultado;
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
    obtenerPublicaciones,
    obtenerPublicacionPorSlug,
    obtenerPublicacionPublicada,
    obtenerEtiquetas,
    obtenerMisPublicaciones,
    obtenerTodasLasPublicaciones,
    obtenerPublicacionPorId,
    crearPublicacion,
    actualizarPublicacion,
    cambiarEstado
};
