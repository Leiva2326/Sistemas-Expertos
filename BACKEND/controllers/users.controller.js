const userService = require('../services/users.service');

const obtenerUsuarios = async (req, res) => {

    try {
        const usuarios = await userService.obtenerUsuarios();

        res.status(200).json({
            success: true,
            total: usuarios.length,
            data: usuarios
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener los usuarios'
        });
    }
};

const obtenerPerfil = async (req, res) => {

    try {
        const perfil = await userService.obtenerPerfil(req.params.username);

        if (!perfil) {
            return res.status(404).json({
                success: false,
                message: 'Este perfil no existe o está desactivado'
            });
        }

        res.status(200).json({
            success: true,
            data: perfil
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener el perfil'
        });
    }
};

const actualizarMiPerfil = async (req, res) => {

    try {
        const usuarioActualizado = await userService.actualizarMiPerfil(req.session.usuario.id, req.body);

        res.status(200).json({
            success: true,
            message: 'Tu perfil se ha actualizado correctamente',
            data: usuarioActualizado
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
            message: 'No se pudo actualizar tu perfil'
        });
    }
};

const cambiarEstado = async (req, res) => {

    try {
        const usuarioActualizado = await userService.cambiarEstado(req.params.id, req.body.status);

        if (!usuarioActualizado) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró el usuario'
            });
        }

        res.status(200).json({
            success: true,
            message: 'El estado de la cuenta se ha actualizado correctamente',
            data: usuarioActualizado
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo cambiar el estado de la cuenta'
        });
    }
};

const cambiarRol = async (req, res) => {

    try {
        const usuarioActualizado = await userService.cambiarRol(req.params.id, req.body.role);

        if (!usuarioActualizado) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró el usuario'
            });
        }

        res.status(200).json({
            success: true,
            message: 'El rol del usuario se ha actualizado correctamente',
            data: usuarioActualizado
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo cambiar el rol del usuario'
        });
    }
};

module.exports = {
    obtenerUsuarios,
    obtenerPerfil,
    actualizarMiPerfil,
    cambiarEstado,
    cambiarRol
};
