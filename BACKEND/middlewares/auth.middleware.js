const authService = require('../services/auth.service');

const validarPassword = (password) => {
    const letras = 'abcdefghijklmnñopqrstuvwxyz';
    const numeros = '0123456789';

    let tieneLetra = false;
    let tieneNumero = false;
    let tieneEspecial = false;

    for (let caracter of password.toLowerCase()) {
        if (letras.includes(caracter)) {
            tieneLetra = true;
        } else if (numeros.includes(caracter)) {
            tieneNumero = true;
        } else if (caracter !== ' ') {
            tieneEspecial = true;
        }
    }

    return password.length >= 6 && tieneLetra && tieneNumero && tieneEspecial;
};

const validarRegistro = (req, res, next) => {
    const datos = req.body || {};

    const name = String(datos.name || '').trim();
    const username = String(datos.username || '').trim().toLowerCase();
    const email = String(datos.email || '').trim().toLowerCase();
    const password = String(datos.password || '');

    let message = '';

    if (name.length < 3 || name.length > 80) {
        message = 'El nombre debe tener entre 3 y 80 caracteres';
    } else if (username.length < 3 || username.length > 30 || username.includes(' ')) {
        message = 'El nombre de usuario debe tener entre 3 y 30 caracteres, sin espacios';
    } else if (!email.includes('@') || !email.includes('.') || email.includes(' ')) {
        message = 'El correo no es válido';
    } else if (!validarPassword(password)) {
        message = 'La contraseña debe tener al menos 6 caracteres, con letras, números y un carácter especial';
    }

    if (message !== '') {
        return res.status(400).json({
            success: false,
            message: message
        });
    }

    req.body = { name, username, email, password };

    next();
};

const validarLogin = (req, res, next) => {
    const datos = req.body || {};

    const email = String(datos.email || '').trim().toLowerCase();
    const password = String(datos.password || '');

    if (email === '' || password === '') {
        return res.status(400).json({
            success: false,
            message: 'Debes escribir tu correo y tu contraseña'
        });
    }

    req.body = { email, password };

    next();
};

const verificarSesion = async (req, res, next) => {
    if (!req.session.usuario) {
        return res.status(401).json({
            success: false,
            message: 'Debes iniciar sesión'
        });
    }

    try {
        const usuario = await authService.obtenerUsuarioPorId(req.session.usuario.id);

        if (!usuario || usuario.status === 'inactive') {
            return res.status(403).json({
                success: false,
                message: 'Tu cuenta está desactivada'
            });
        }

        // por si el administrador le cambió el rol mientras tenía la sesión abierta
        req.session.usuario.role = usuario.role;

        next();

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo verificar la sesión'
        });
    }
};

const verificarAdmin = (req, res, next) => {
    if (req.session.usuario.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Solo el administrador puede hacer esto'
        });
    }

    next();
};

module.exports = {
    validarRegistro,
    validarLogin,
    verificarSesion,
    verificarAdmin
};
