const uploadService = require('../services/uploads.service');

const subirImagen = async (req, res) => {

    try {
        const url = await uploadService.subirImagen(req.file);

        res.status(201).json({
            success: true,
            message: 'La imagen se ha subido correctamente',
            data: { url: url }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo subir la imagen'
        });
    }
};

module.exports = {
    subirImagen
};
