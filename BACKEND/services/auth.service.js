const bcrypt = require('bcrypt');

const User = require('../models/User');

const registrarUsuario = async (datosUsuario) => {
    const passwordHash = await bcrypt.hash(datosUsuario.password, 10);

    const nuevoUsuario = await User.create({
        name: datosUsuario.name,
        username: datosUsuario.username,
        email: datosUsuario.email,
        passwordHash: passwordHash
    });

    return {
        _id: nuevoUsuario._id,
        name: nuevoUsuario.name,
        username: nuevoUsuario.username,
        email: nuevoUsuario.email,
        role: nuevoUsuario.role,
        createdAt: nuevoUsuario.createdAt
    };
};

const iniciarSesion = async (email, password) => {
    const usuario = await User.findOne({ email: email });
    if (!usuario || !usuario.passwordHash) {
        return null;
    }
    const passwordCorrecta = await bcrypt.compare(password, usuario.passwordHash);
    if (!passwordCorrecta) {
        return null;
    }
    return {
        _id: usuario._id,
        name: usuario.name,
        username: usuario.username,
        email: usuario.email,
        role: usuario.role,
        status: usuario.status
    };
};

const obtenerUsuarioPorId = async (id) => {
    const usuario = await User.findOne({ _id: id }).select('-passwordHash');

    return usuario;
};

module.exports = {
    registrarUsuario,
    iniciarSesion,
    obtenerUsuarioPorId
};
