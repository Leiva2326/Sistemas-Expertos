const multer = require('multer');

// imágenes permitidas
const extensiones = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
};

// la imagen se guarda en memoria para mandarla a Cloudinary
const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        cb(null, extensiones[file.mimetype] !== undefined);
    }
});

const subirImagen = (req, res, next) => {
    upload.single('image')(req, res, (error) => {
        let message = '';

        if (error && error.code === 'LIMIT_FILE_SIZE') {
            message = 'La imagen no puede pesar más de 2 MB';
        } else if (error || !req.file) {
            message = 'Elige una imagen JPG, PNG o WebP';
        }

        if (message !== '') {
            return res.status(400).json({
                success: false,
                message: message
            });
        }

        next();
    });
};

module.exports = {
    subirImagen
};
