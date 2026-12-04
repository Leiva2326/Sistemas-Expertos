const User = require('../models/User');
const Blog = require('../models/Blog');
const postService = require('./posts.service');

const obtenerUsuarios = async () => {
    const usuarios = await User.find().select('-passwordHash').sort({ createdAt: -1 });

    const resultado = [];

    for (let usuario of usuarios) {
        const blog = await Blog.findOne({ ownerId: usuario._id }).select('name slug status');

        resultado.push({ ...usuario.toObject(), blog: blog });
    }

    return resultado;
};

// se pueden ver los perfiles sin iniciar sesión
const obtenerPerfil = async (username) => {
    const usuario = await User.findOne({ username: username, status: 'active' })
        .select('name username bio avatarUrl createdAt');

    if (!usuario) {
        return null;
    }

    const blog = await Blog.findOne({ ownerId: usuario._id, status: 'active' })
        .select('name slug description coverUrl');
    const publicaciones = await postService.obtenerPublicaciones({ autor: username });

    let likes = 0;

    for (let publicacion of publicaciones) {
        likes = likes + publicacion.likes;
    }

    return { ...usuario.toObject(), blog: blog, postCount: publicaciones.length, likes: likes };
};

const actualizarMiPerfil = async (idUsuario, datosPerfil) => {
    const usuarioActualizado = await User.findOneAndUpdate(
        { _id: idUsuario },
        {
            name: datosPerfil.name,
            username: datosPerfil.username,
            bio: datosPerfil.bio,
            avatarUrl: datosPerfil.avatarUrl
        },
        { returnDocument: 'after' }
    ).select('-passwordHash');

    return usuarioActualizado;
};

const cambiarEstado = async (id, status) => {
    const usuarioActualizado = await User.findOneAndUpdate(
        { _id: id },
        { status: status },
        { returnDocument: 'after' }
    ).select('-passwordHash');

    return usuarioActualizado;
};

const cambiarRol = async (id, role) => {
    const usuarioActualizado = await User.findOneAndUpdate(
        { _id: id },
        { role: role },
        { returnDocument: 'after' }
    ).select('-passwordHash');

    return usuarioActualizado;
};

module.exports = {
    obtenerUsuarios,
    obtenerPerfil,
    actualizarMiPerfil,
    cambiarEstado,
    cambiarRol
};
