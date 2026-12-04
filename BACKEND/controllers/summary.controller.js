const summaryService = require('../services/summary.service');

const obtenerMiResumen = async (req, res) => {

    try {
        const resumen = await summaryService.obtenerMiResumen(req.session.usuario.id);

        res.status(200).json({
            success: true,
            data: resumen
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener tu resumen'
        });
    }
};

const obtenerResumenAdmin = async (req, res) => {

    try {
        const resumen = await summaryService.obtenerResumenAdmin();

        res.status(200).json({
            success: true,
            data: resumen
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo obtener el resumen'
        });
    }
};

module.exports = {
    obtenerMiResumen,
    obtenerResumenAdmin
};
