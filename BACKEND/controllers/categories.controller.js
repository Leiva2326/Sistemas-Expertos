const categoryService = require('../services/categories.service');

const obtenerCategoriasActivas = async (req, res) => {

    try {
        const categorias = await categoryService.obtenerCategoriasActivas();

        res.status(200).json({
            success: true,
            total: categorias.length,
            data: categorias
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener las categorías'
        });
    }
};

const obtenerCategorias = async (req, res) => {

    try {
        const categorias = await categoryService.obtenerCategorias();

        res.status(200).json({
            success: true,
            total: categorias.length,
            data: categorias
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener las categorías'
        });
    }
};

const obtenerCategoriaPorId = async (req, res) => {

    try {
        const categoria = await categoryService.obtenerCategoriaPorId(req.params.id);

        if (!categoria) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró la categoría'
            });
        }

        res.status(200).json({
            success: true,
            data: categoria
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener la categoría'
        });
    }
};

const crearCategoria = async (req, res) => {

    try {
        const nuevaCategoria = await categoryService.crearCategoria(req.body);

        res.status(201).json({
            success: true,
            message: 'La categoría se ha creado correctamente',
            data: nuevaCategoria
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Ya existe una categoría con ese nombre'
            });
        }
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo crear la categoría'
        });
    }
};

const actualizarCategoria = async (req, res) => {

    try {
        const categoriaActualizada = await categoryService.actualizarCategoria(req.params.id, req.body);

        if (!categoriaActualizada) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró la categoría'
            });
        }

        res.status(200).json({
            success: true,
            message: 'La categoría se ha actualizado correctamente',
            data: categoriaActualizada
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Ya existe una categoría con ese nombre'
            });
        }
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo actualizar la categoría'
        });
    }
};

const cambiarEstado = async (req, res) => {

    try {
        const categoriaActualizada = await categoryService.cambiarEstado(req.params.id, req.body.status);

        if (!categoriaActualizada) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró la categoría'
            });
        }

        res.status(200).json({
            success: true,
            message: 'El estado de la categoría se ha actualizado correctamente',
            data: categoriaActualizada
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo cambiar el estado de la categoría'
        });
    }
};

// no se borra, solamente se desactiva
const eliminarCategoria = async (req, res) => {

    try {
        const categoriaEliminada = await categoryService.cambiarEstado(req.params.id, 'inactive');

        if (!categoriaEliminada) {
            return res.status(404).json({
                success: false,
                message: 'No se encontró la categoría'
            });
        }

        res.status(200).json({
            success: true,
            message: 'La categoría se ha eliminado correctamente',
            data: categoriaEliminada
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo eliminar la categoría'
        });
    }
};

module.exports = {
    obtenerCategoriasActivas,
    obtenerCategorias,
    obtenerCategoriaPorId,
    crearCategoria,
    actualizarCategoria,
    cambiarEstado,
    eliminarCategoria
};
