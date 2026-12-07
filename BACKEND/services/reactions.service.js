const Reaction = require('../models/Reaction');

const contarMeGusta = async (idPublicacion) => {
    const total = await Reaction.countDocuments({ postId: idPublicacion });

    return total;
};

const obtenerMiReaccion = async (idUsuario, idPublicacion) => {
    const reaccion = await Reaction.findOne({ postId: idPublicacion, userId: idUsuario });

    return reaccion;
};

const cambiarMeGusta = async (idUsuario, idPublicacion) => {
    const reaccion = await obtenerMiReaccion(idUsuario, idPublicacion);

    if (reaccion) {
        await Reaction.deleteOne({ _id: reaccion._id });
        return false;
    }

    await Reaction.create({ postId: idPublicacion, userId: idUsuario });
    return true;
};

module.exports = {
    contarMeGusta,
    obtenerMiReaccion,
    cambiarMeGusta
};
