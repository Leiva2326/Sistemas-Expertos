const postService = require('../services/posts.service');
const blogService = require('../services/blogs.service');

const obtenerMisPublicaciones = async (req, res) => {

    try {
        const publicaciones = await postService.obtenerMisPublicaciones(req.session.usuario.id);

        res.status(200).json({
            success: true,
            total: publicaciones.length,
            data: publicaciones
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener tus publicaciones'
        });
    }
};

const obtenerMiPublicacion = (req, res) => {
    res.status(200).json({
        success: true,
        data: req.publicacion
    });
};

const crearPublicacion = async (req, res) => {

    try {
        const blog = await blogService.obtenerMiBlog(req.session.usuario.id);

        if (!blog) {
            return res.status(409).json({
                success: false,
                message: 'Primero debes crear tu blog'
            });
        }

        const nuevaPublicacion = await postService.crearPublicacion(req.session.usuario.id, blog._id, req.body);

        res.status(201).json({
            success: true,
            message: 'La publicación se ha creado correctamente',
            data: nuevaPublicacion
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo crear la publicación'
        });
    }
};

const actualizarPublicacion = async (req, res) => {

    try {
        const publicacionActualizada = await postService.actualizarPublicacion(req.publicacion, req.body);

        res.status(200).json({
            success: true,
            message: 'La publicación se ha actualizado correctamente',
            data: publicacionActualizada
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo actualizar la publicación'
        });
    }
};

const cambiarEstado = async (req, res) => {

    try {
        const publicacionActualizada = await postService.cambiarEstado(req.publicacion, req.body.status);

        res.status(200).json({
            success: true,
            message: 'El estado de la publicación se ha actualizado correctamente',
            data: publicacionActualizada
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo cambiar el estado de la publicación'
        });
    }
};

module.exports = {
    obtenerMisPublicaciones,
    obtenerMiPublicacion,
    crearPublicacion,
    actualizarPublicacion,
    cambiarEstado
};
