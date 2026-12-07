const Category = require('../models/Category');
const Post = require('../models/Post');
const slugService = require('./slug.service');

const obtenerCategoriasActivas = async () => {
    const categorias = await Category.find({ status: 'active' }).sort({ name: 1 });

    return categorias;
};

const obtenerCategorias = async () => {
    const categorias = await Category.find().sort({ name: 1 });

    const resultado = [];

    for (let categoria of categorias) {
        const postCount = await Post.countDocuments({ categoryId: categoria._id, status: 'published' });

        resultado.push({ ...categoria.toObject(), postCount: postCount });
    }

    return resultado;
};

const obtenerCategoriaPorId = async (id) => {
    const categoria = await Category.findOne({ _id: id });

    return categoria;
};

const crearCategoria = async (datosCategoria) => {
    const nuevaCategoria = await Category.create({
        name: datosCategoria.name,
        slug: slugService.crearSlug(datosCategoria.name),
        description: datosCategoria.description
    });

    return nuevaCategoria;
};

const actualizarCategoria = async (id, datosCategoria) => {
    const categoriaActualizada = await Category.findOneAndUpdate(
        { _id: id },
        {
            name: datosCategoria.name,
            slug: slugService.crearSlug(datosCategoria.name),
            description: datosCategoria.description
        },
        { returnDocument: 'after' }
    );

    return categoriaActualizada;
};

const cambiarEstado = async (id, status) => {
    const categoriaActualizada = await Category.findOneAndUpdate(
        { _id: id },
        { status: status },
        { returnDocument: 'after' }
    );

    return categoriaActualizada;
};

module.exports = {
    obtenerCategoriasActivas,
    obtenerCategorias,
    obtenerCategoriaPorId,
    crearCategoria,
    actualizarCategoria,
    cambiarEstado
};
