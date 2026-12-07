const rutaNoEncontrada = (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Esta ruta no existe'
    });
};

// Express lo reconoce como manejador de errores porque recibe 4 parámetros
const manejarErrores = (error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            success: false,
            message: 'El JSON enviado no es válido'
        });
    }

    if (error.type === 'entity.too.large') {
        return res.status(413).json({
            success: false,
            message: 'El contenido enviado es demasiado largo'
        });
    }

    console.error(error);
    res.status(500).json({
        success: false,
        message: 'Ocurrió un error en el servidor'
    });
};

module.exports = {
    rutaNoEncontrada,
    manejarErrores
};
