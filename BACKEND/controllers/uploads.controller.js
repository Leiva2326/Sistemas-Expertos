
const subirImagen = (req, res) => {
    res.status(201).json({
        success: true,
        message: 'La imagen se ha subido correctamente',
        data: { url: `/uploads/${req.file.filename}` }
    });
};

module.exports = {
    subirImagen
};
