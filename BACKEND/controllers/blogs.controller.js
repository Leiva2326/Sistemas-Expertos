const blogService = require('../services/blogs.service');

const obtenerBlogsActivos = async (req, res) => {

    try {
        const blogs = await blogService.obtenerBlogsActivos();

        res.status(200).json({
            success: true,
            total: blogs.length,
            data: blogs
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener los blogs'
        });
    }
};

const obtenerBlogPorSlug = async (req, res) => {

    try {
        const blog = await blogService.obtenerBlogPorSlug(req.params.slug);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró el blog'
            });
        }

        res.status(200).json({
            success: true,
            data: blog
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener el blog'
        });
    }
};

const obtenerBlogs = async (req, res) => {

    try {
        const blogs = await blogService.obtenerBlogs();

        res.status(200).json({
            success: true,
            total: blogs.length,
            data: blogs
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener los blogs'
        });
    }
};

const obtenerMiBlog = async (req, res) => {

    try {
        const blog = await blogService.obtenerMiBlog(req.session.usuario.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Todavía no tienes un blog'
            });
        }

        res.status(200).json({
            success: true,
            data: blog
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener tu blog'
        });
    }
};

const crearBlog = async (req, res) => {

    try {
        const nuevoBlog = await blogService.crearBlog(req.session.usuario.id, req.body);

        res.status(201).json({
            success: true,
            message: 'El blog se ha creado correctamente',
            data: nuevoBlog
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: error.keyPattern.ownerId
                    ? 'Ya tienes un blog'
                    : 'Ya existe un blog con ese nombre'
            });
        }
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo crear el blog'
        });
    }
};

const actualizarMiBlog = async (req, res) => {

    try {
        const blogActualizado = await blogService.actualizarMiBlog(req.session.usuario.id, req.body);

        if (!blogActualizado) {
            return res.status(404).json({
                success: false,
                message: 'Todavía no tienes un blog'
            });
        }

        res.status(200).json({
            success: true,
            message: 'El blog se ha actualizado correctamente',
            data: blogActualizado
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Ya existe un blog con ese nombre'
            });
        }
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo actualizar el blog'
        });
    }
};

const cambiarEstado = async (req, res) => {

    try {
        const blogActualizado = await blogService.cambiarEstado(req.params.id, req.body.status);

        if (!blogActualizado) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró el blog'
            });
        }

        res.status(200).json({
            success: true,
            message: 'El estado del blog se ha actualizado correctamente',
            data: blogActualizado
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo cambiar el estado del blog'
        });
    }
};

module.exports = {
    obtenerBlogsActivos,
    obtenerBlogPorSlug,
    obtenerBlogs,
    obtenerMiBlog,
    crearBlog,
    actualizarMiBlog,
    cambiarEstado
};
