const cloudinary = require('../config/cloudinary');

const subirImagen = async (archivo) => {
    const imagen = `data:${archivo.mimetype};base64,${archivo.buffer.toString('base64')}`;
    const resultado = await cloudinary.uploader.upload(imagen, {
        folder: 'mjl'
    });

    return resultado.secure_url;
};

module.exports = {
    subirImagen
};
