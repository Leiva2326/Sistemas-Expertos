// Convierte un texto en la parte final de una URL: "Vida y Salud" queda como "vida-y-salud"
// El slug se genera automáticamente, en nuestro caso, NO es escrito por nadie dentro de la plataforma

const crearSlug = (texto) => {
    const permitidos = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const conTilde = 'áéíóúüñ';
    const sinTilde = 'aeiouun';

    let slug = '';

    for (let caracter of texto.toLowerCase()) {
        if (conTilde.includes(caracter)) {
            caracter = sinTilde[conTilde.indexOf(caracter)];
        }

        if (permitidos.includes(caracter)) {
            slug += caracter;
        } else if (slug !== '' && !slug.endsWith('-')) {
            slug += '-';
        }
    }

    if (slug.endsWith('-')) {
        slug = slug.slice(0, -1);
    }

    return slug;
};

module.exports = {
    crearSlug
};
