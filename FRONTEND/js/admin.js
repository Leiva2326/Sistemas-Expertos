// funciones que comparten las pantallas del administrador
async function enviarCambio(URL, body, recargar) {

    try {
        const response = await fetch(URL, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()

        mostrarMensaje(data)
        recargar()
        obtenerMenuAdmin()

    } catch (error) {
        console.error(error)
        mostrarMensaje({ success: false, message: 'No se pudo conectar con el servidor' })
    }

}


function marcarPestana(id) {
    const pestana = document.getElementById(id) || document.querySelector('.tabs-bar .nav-link')

    pestana.classList.add('active')
}


function buscarTexto(textos) {
    const busqueda = document.getElementById('search').value.trim().toLowerCase()

    return textos.join(' ').toLowerCase().includes(busqueda)
}


function mostrarConteo(mostrados, total) {
    document.getElementById('shown').textContent = mostrados
    document.getElementById('total').textContent = total
}
