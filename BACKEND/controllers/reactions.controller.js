const reactionService = require('../services/reactions.service');

const obtenerMeGusta = async (req, res) => {

    try {
        const likes = await reactionService.contarMeGusta(req.publicacion._id);
        let liked = false;

        //muestra si el usuario ya le dio like a una publicación
        if (req.session.usuario) {
            const reaccion = await reactionService.obtenerMiReaccion(req.session.usuario.id, req.publicacion._id);
            liked = reaccion !== null;
        }

        res.status(200).json({
            success: true,
            data: { likes, liked }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'No se pudieron obtener los "me gusta"'
        });
    }
};

const cambiarMeGusta = async (req, res) => {

    try {
        const liked = await reactionService.cambiarMeGusta(req.session.usuario.id, req.publicacion._id);
        const likes = await reactionService.contarMeGusta(req.publicacion._id);

        res.status(200).json({
            success: true,
            message: liked ? 'Te gusta esta publicación' : 'Ya no te gusta esta publicación',
            data: { likes, liked }
        });

    } catch (error) {
        console.error(error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Ya le diste "me gusta" a esta publicación'
            });
        }

        res.status(500).json({
            success: false,
            message: 'No se pudo guardar el "me gusta"'
        });
    }
};

module.exports = {
    obtenerMeGusta,
    cambiarMeGusta
};
