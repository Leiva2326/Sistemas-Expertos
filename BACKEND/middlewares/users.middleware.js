const mongoose = require('mongoose');

const validarId = (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({
            success: false,
            message: 'No se encontró el usuario'
        });
    }

    next();
};

const verificarOtraCuenta = (req, res, next) => {
    if (req.params.id === String(req.session.usuario.id)) {
        return res.status(403).json({
            success: false,
            message: 'No puedes cambiar el estado ni el rol de tu propia cuenta'
        });
    }

    next();
};

const validarPerfil = (req, res, next) => {
    const datos = req.body || {};

    const name = String(datos.name || '').trim();
    const username = String(datos.username || '').trim().toLowerCase();
    const bio = String(datos.bio || '').trim();
    const avatarUrl = String(datos.avatarUrl || '').trim();

    let message = '';

    if (name.length < 3 || name.length > 80) {
        message = 'El nombre debe tener entre 3 y 80 caracteres';
    } else if (username.length < 3 || username.length > 30 || username.includes(' ')) {
        message = 'El nombre de usuario debe tener entre 3 y 30 caracteres, sin espacios';
    } else if (bio.length > 160) {
        message = 'La biografía no puede tener más de 160 caracteres';
    }

    if (message !== '') {
        return res.status(400).json({
            success: false,
            message: message
        });
    }

    req.body = { name, username, bio, avatarUrl };

    next();
};

const validarEstado = (req, res, next) => {
    const datos = req.body || {};

    if (datos.status !== 'active' && datos.status !== 'inactive') {
        return res.status(400).json({
            success: false,
            message: 'El estado debe ser active o inactive'
        });
    }

    next();
};

const validarRol = (req, res, next) => {
    const datos = req.body || {};

    if (datos.role !== 'author' && datos.role !== 'admin') {
        return res.status(400).json({
            success: false,
            message: 'El rol debe ser author o admin'
        });
    }

    next();
};

module.exports = {
    validarId,
    verificarOtraCuenta,
    validarPerfil,
    validarEstado,
    validarRol
};
