const reportService = require('../services/reports.service');

const obtenerReportes = async (req, res) => {

    try {
        const reportes = await reportService.obtenerReportes();

        res.status(200).json({
            success: true,
            total: reportes.length,
            data: reportes
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener los reportes'
        });
    }
};

const crearReporte = async (req, res) => {

    try {
        const nuevoReporte = await reportService.crearReporte(req.session.usuario.id, req.body);

        res.status(201).json({
            success: true,
            message: 'El reporte se ha enviado correctamente',
            data: nuevoReporte
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Ya habías reportado este contenido'
            });
        }
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo enviar el reporte'
        });
    }
};

const cambiarEstado = async (req, res) => {

    try {
        let reporteActualizado;

        if (req.body.status === 'resolved') {
            reporteActualizado = await reportService.resolverReporte(req.reporte, req.session.usuario.id);
        } else {
            reporteActualizado = await reportService.descartarReporte(req.reporte, req.session.usuario.id);
        }

        res.status(200).json({
            success: true,
            message: req.body.status === 'resolved'
                ? 'El contenido se ocultó y el reporte quedó resuelto'
                : 'El reporte quedó descartado',
            data: reporteActualizado
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudo actualizar el reporte'
        });
    }
};

module.exports = {
    obtenerReportes,
    crearReporte,
    cambiarEstado
};
