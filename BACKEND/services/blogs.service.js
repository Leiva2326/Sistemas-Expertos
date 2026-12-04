const Blog = require('../models/Blog');
const Post = require('../models/Post');
const slugService = require('./slug.service');

const obtenerBlogsActivos = async () => {
    const blogs = await Blog.find({ status: 'active' })
        .populate('ownerId', 'name username bio avatarUrl status')
        .sort({ createdAt: -1 });

    // si la cuenta del autor está desactivada, su blog tampoco se muestra
    return blogs.filter((blog) => blog.ownerId.status === 'active');
};

const obtenerBlogPorSlug = async (slug) => {
    const blog = await Blog.findOne({ slug: slug, status: 'active' })
        .populate('ownerId', 'name username bio avatarUrl status');

    if (!blog || blog.ownerId.status === 'inactive') {
        return null;
    }

    return blog;
};

const obtenerBlogs = async () => {
    const blogs = await Blog.find()
        .populate('ownerId', 'name username status')
        .sort({ createdAt: -1 });

    const resultado = [];

    for (let blog of blogs) {
        const postCount = await Post.countDocuments({ blogId: blog._id, status: 'published' });

        resultado.push({ ...blog.toObject(), postCount: postCount });
    }

    return resultado;
};

const obtenerMiBlog = async (idUsuario) => {
    const blog = await Blog.findOne({ ownerId: idUsuario });

    return blog;
};

const crearBlog = async (idUsuario, datosBlog) => {
    const nuevoBlog = await Blog.create({
        ownerId: idUsuario,
        name: datosBlog.name,
        slug: slugService.crearSlug(datosBlog.name),
        description: datosBlog.description,
        coverUrl: datosBlog.coverUrl
    });

    return nuevoBlog;
};

const actualizarMiBlog = async (idUsuario, datosBlog) => {
    const blogActualizado = await Blog.findOneAndUpdate(
        { ownerId: idUsuario },
        {
            name: datosBlog.name,
            slug: slugService.crearSlug(datosBlog.name),
            description: datosBlog.description,
            coverUrl: datosBlog.coverUrl
        },
        { returnDocument: 'after' }
    );

    return blogActualizado;
};

const cambiarEstado = async (id, status) => {
    const blogActualizado = await Blog.findOneAndUpdate(
        { _id: id },
        { status: status },
        { returnDocument: 'after' }
    );

    return blogActualizado;
};

module.exports = {
    obtenerBlogsActivos,
    obtenerBlogPorSlug,
    obtenerBlogs,
    obtenerMiBlog,
    crearBlog,
    actualizarMiBlog,
    cambiarEstado
};
