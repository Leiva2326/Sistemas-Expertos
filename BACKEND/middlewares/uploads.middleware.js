const path = require('path');
const multer = require('multer');

// imágenes permitidas
const extensiones = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
};

const storage = multer.diskStorage({
    destination: path.join(__dirname, '../uploads'),
    filename: (req, file, cb) => {
        const codigo = Math.random().toString(36).slice(2, 8);

        cb(null, `${Date.now()}-${codigo}${extensiones[file.mimetype]}`);
    }
});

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
