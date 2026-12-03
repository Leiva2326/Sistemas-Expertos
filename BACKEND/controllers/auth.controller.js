const authService = require('../services/auth.service');

const registrarUsuario = async (req, res) => {

    try {
        const nuevoUsuario = await authService.registrarUsuario(req.body);
        res.status(201).json({
            success: true,
            message: 'La cuenta se ha creado correctamente',
            data: nuevoUsuario
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: error.keyPattern.email
                    ? 'El correo ya está registrado'
                    : 'El nombre de usuario ya está en uso'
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
    obtenerSesion,
    cerrarSesion
};
