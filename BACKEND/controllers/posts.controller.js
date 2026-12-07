const postService = require('../services/posts.service');
const blogService = require('../services/blogs.service');
const reportService = require('../services/reports.service');

const obtenerPublicaciones = async (req, res) => {

    try {
        const publicaciones = await postService.obtenerPublicaciones(req.query);

        let pagina = parseInt(req.query.pagina);
        let limite = parseInt(req.query.limite);

        if (!pagina || pagina < 1) {
            pagina = 1;
        }

        if (!limite || limite < 1) {
            limite = 9;
        }

        const inicio = (pagina - 1) * limite;

        res.status(200).json({
            success: true,
            total: publicaciones.length,
            pagina: pagina,
            paginas: Math.ceil(publicaciones.length / limite),
            data: publicaciones.slice(inicio, inicio + limite)
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener las publicaciones'
        });
    }
};

const obtenerPublicacionPorSlug = async (req, res) => {

    try {
        const publicacion = await postService.obtenerPublicacionPorSlug(req.params.slug);

        if (!publicacion) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró la publicación'
            });
        }

        res.status(200).json({
            success: true,
            data: publicacion
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener la publicación'
        });
    }
};

const obtenerEtiquetas = async (req, res) => {

    try {
        const etiquetas = await postService.obtenerEtiquetas();

        res.status(200).json({
            success: true,
            total: etiquetas.length,
            data: etiquetas
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener las etiquetas'
        });
    }
};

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

const obtenerTodasLasPublicaciones = async (req, res) => {

    try {
        const publicaciones = await postService.obtenerTodasLasPublicaciones();

        res.status(200).json({
            success: true,
            total: publicaciones.length,
            data: publicaciones
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener las publicaciones'
        });
    }
};

const moderarPublicacion = async (req, res) => {

    try {
        const publicacionActualizada = await postService.cambiarEstado(req.publicacion, req.body.status);

        if (req.body.status === 'hidden') {
            await reportService.resolverReportes('post', req.publicacion._id, req.session.usuario.id);
        }

        res.status(200).json({
            success: true,
            message: req.body.status === 'hidden'
                ? 'La publicación se ha ocultado correctamente'
                : 'La publicación se ha restaurado correctamente',
            data: publicacionActualizada
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo moderar la publicación'
        });
    }
};

module.exports = {
    obtenerPublicaciones,
    obtenerPublicacionPorSlug,
    obtenerEtiquetas,
    obtenerMisPublicaciones,
    obtenerMiPublicacion,
    crearPublicacion,
    actualizarPublicacion,
    cambiarEstado,
    obtenerTodasLasPublicaciones,
    moderarPublicacion
};
