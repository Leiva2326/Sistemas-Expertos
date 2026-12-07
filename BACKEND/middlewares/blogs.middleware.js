const mongoose = require('mongoose');

const slugService = require('../services/slug.service');

const validarId = (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({
            success: false,
            message: 'No se encontró el blog'
        });
    }

    next();
};

const validarBlog = (req, res, next) => {
    const datos = req.body || {};

    const name = String(datos.name || '').trim();
    const description = String(datos.description || '').trim();
    const coverUrl = String(datos.coverUrl || '').trim();
    const slug = slugService.crearSlug(name);

    let message = '';

    if (slug === '') {
        message = 'Escribe el nombre de tu blog';
    } else if (slug === 'me' || slug === 'all') {
        message = 'Ese nombre no está disponible';
    } else if (name.length > 60) {
        message = 'El nombre no puede tener más de 60 caracteres';
    } else if (description.length > 200) {
        message = 'La descripción no puede tener más de 200 caracteres';
    }

    if (message !== '') {
        return res.status(400).json({
            success: false,
            message: message
        });
    }

    req.body = { name, description, coverUrl };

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

module.exports = {
    validarId,
    validarBlog,
    validarEstado
};
