const authService = require('../services/auth.service');

const registrarUsuario = async (req, res) => {

    try {
        await authService.registrarUsuario(req.body);

        // la misma respuesta aunque el correo ya tenga cuenta, para no revelarlo
        res.status(201).json({
            success: true,
            message: 'Te enviamos un código a tu correo para verificar tu cuenta',
            data: { email: req.body.email }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'El nombre de usuario ya está en uso'
            });
        }
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo crear la cuenta'
        });
    }
};

const iniciarSesion = async (req, res) => {

    try {

        const usuario = await authService.iniciarSesion(req.body.email, req.body.password);

        if (usuario === 'bloqueado') {
            return res.status(429).json({
                success: false,
                message: 'Demasiados intentos fallidos, espera 15 minutos o cambia tu contraseña'
            });
        }

        if (usuario === 'sin-verificar') {
            return res.status(403).json({
                success: false,
                message: 'Primero verifica tu correo, te enviamos un código',
                data: { needsVerification: true }
            });
        }

        if (!usuario) {
            return res.status(401).json({
                success: false,
                message: 'Correo o contraseña incorrectos'
            });
        }

        if (usuario.status === 'inactive') {
            return res.status(403).json({
                success: false,
                message: 'Tu cuenta está desactivada'
            });
        }

        req.session.usuario = {
            id: usuario._id,
            role: usuario.role
        };

        res.status(200).json({
            success: true,
            message: 'Has iniciado sesión correctamente',
            data: usuario
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'No se pudo iniciar sesión'
        });

    }

};

const iniciarSesionConGoogle = async (req, res) => {

    try {
        const usuario = await authService.iniciarSesionConGoogle(req.body.credential);

        if (!usuario) {
            return res.status(401).json({
                success: false,
                message: 'No se pudo verificar tu cuenta de Google'
            });
        }

        if (usuario.status === 'inactive') {
            return res.status(403).json({
                success: false,
                message: 'Tu cuenta está desactivada'
            });
        }

        req.session.usuario = {
            id: usuario._id,
            role: usuario.role
        };

        res.status(200).json({
            success: true,
            message: 'Has iniciado sesión correctamente',
            data: usuario
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo iniciar sesión con Google'
        });
    }
};

// misma respuesta para pedir el código de recuperación o el de verificación
const responderSolicitud = (res, resultado, message) => {
    if (resultado === 'espera') {
        return res.status(429).json({
            success: false,
            message: 'Espera un minuto antes de pedir otro código'
        });
    }

    res.status(200).json({
        success: true,
        message: message
    });
};

const solicitarCodigo = async (req, res) => {

    try {
        const resultado = await authService.solicitarCodigo(req.body.email, 'recuperar');

        responderSolicitud(res, resultado, 'Si el correo está registrado, te enviamos un código para cambiar tu contraseña');

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo enviar el código'
        });
    }
};

const reenviarVerificacion = async (req, res) => {

    try {
        const resultado = await authService.solicitarCodigo(req.body.email, 'verificar');

        responderSolicitud(res, resultado, 'Si la cuenta está pendiente de verificar, te enviamos un código nuevo');

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo enviar el código'
        });
    }
};

// respuesta según lo que devolvió la revisión del código
const responderCodigo = (res, resultado, message) => {
    if (resultado === 'vencido') {
        return res.status(400).json({
            success: false,
            message: 'El código venció, pide uno nuevo'
        });
    }

    if (resultado === 'intentos') {
        return res.status(429).json({
            success: false,
            message: 'Demasiados intentos, pide un código nuevo'
        });
    }

    if (resultado === 'invalido') {
        return res.status(400).json({
            success: false,
            message: 'El código no es correcto'
        });
    }

    res.status(200).json({
        success: true,
        message: message
    });
};

const verificarCorreo = async (req, res) => {

    try {
        const resultado = await authService.verificarCorreo(req.body.email, req.body.code);

        responderCodigo(res, resultado, 'Tu correo quedó verificado, ya puedes iniciar sesión');

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo verificar el correo'
        });
    }
};

const restablecerPassword = async (req, res) => {

    try {
        const resultado = await authService.restablecerPassword(req.body.email, req.body.code, req.body.password);

        responderCodigo(res, resultado, 'Tu contraseña se cambió correctamente, ya puedes iniciar sesión');

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo cambiar la contraseña'
        });
    }
};

const cambiarPassword = async (req, res) => {

    try {
        const cambiada = await authService.cambiarPassword(req.session.usuario.id, req.body.currentPassword, req.body.newPassword);

        if (!cambiada) {
            return res.status(400).json({
                success: false,
                message: 'La contraseña actual no es correcta'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Tu contraseña se cambió correctamente'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo cambiar la contraseña'
        });
    }
};

const obtenerSesion = async (req, res) => {

    try {
        const usuario = await authService.obtenerUsuarioPorId(req.session.usuario.id);

        res.status(200).json({
            success: true,
            data: usuario
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener la sesión'
        });
    }
};

const cerrarSesion = (req, res) => {

    req.session.destroy((error) => {
        if (error) {
            console.error(error);
            return res.status(500).json({
                success: false,
                message: 'No se pudo cerrar la sesión'
            });
        }

        res.clearCookie('connect.sid');

        res.status(200).json({
            success: true,
            message: 'Has cerrado sesión correctamente'
        });
    });
};

module.exports = {
    registrarUsuario,
    iniciarSesion,
    iniciarSesionConGoogle,
    solicitarCodigo,
    reenviarVerificacion,
    verificarCorreo,
    restablecerPassword,
    cambiarPassword,
    obtenerSesion,
    cerrarSesion
};
