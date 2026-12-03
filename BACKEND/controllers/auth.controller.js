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

module.exports = {
    registrarUsuario
};
