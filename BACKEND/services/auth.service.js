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

module.exports = {
    registrarUsuario
};
