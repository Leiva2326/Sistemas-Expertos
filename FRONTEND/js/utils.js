const PORTADA = '/assets/img/ejemplos/cat-personal.jpg'


// evita que un texto escrito por alguien se tome como código HTML
function limpiar(texto) {
    return String(texto || '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;')
}


function formatearFecha(fecha) {
    const opciones = { day: 'numeric', month: 'short', year: 'numeric' }

    return new Date(fecha).toLocaleDateString('es-HN', opciones)
}


function obtenerIniciales(nombre) {
    const palabras = nombre.split(' ')
    let iniciales = palabras[0].substring(0, 1)

    if (palabras.length > 1) {
        iniciales += palabras[1].substring(0, 1)
    }

    return iniciales.toUpperCase()
}


function crearAvatar(usuario, clase) {
    if (usuario.avatarUrl) {
        return `<span class="avatar ${clase}" style="background-image: url('${limpiar(usuario.avatarUrl)}')"></span>`
    }

    return `<span class="avatar ${clase}">${limpiar(obtenerIniciales(usuario.name))}</span>`
}


function mostrarPortada(id, url) {
    const contenedor = document.getElementById(id)

    contenedor.style.backgroundImage = `url('${url}')`
    contenedor.textContent = ''
}


async function subirImagen(archivo) {

    const URL = '/api/uploads'
    const body = new FormData()

    body.append('image', archivo)

    const response = await fetch(URL, {
        method: 'POST',
        body: body
    })

    return await response.json()

}


function mostrarMensaje(data) {
    const mensaje = document.getElementById('form-message')

    mensaje.textContent = data.message
    mensaje.classList.toggle('text-danger', data.success === false)
}


// avisa que los campos cambiaron, para que se actualicen los contadores y la vista previa
function actualizarFormulario(id) {
    for (let campo of document.getElementById(id).elements) {
        campo.dispatchEvent(new Event('input'))
    }
}


function obtenerParametro(nombre) {
    const parametros = new URLSearchParams(window.location.search)

    return parametros.get(nombre) || ''
}


// cuadro de confirmación: el botón lleva el mismo texto que el título
let accionGlobal = null


function confirmar(titulo, texto, accion) {
    document.getElementById('confirm-title').textContent = titulo
    document.getElementById('confirm-text').textContent = texto
    document.getElementById('confirm-button').textContent = titulo
    accionGlobal = accion

    bootstrap.Modal.getOrCreateInstance(document.getElementById('confirm-modal')).show()
}


function aceptarConfirmacion() {
    bootstrap.Modal.getOrCreateInstance(document.getElementById('confirm-modal')).hide()
    accionGlobal()
}


// aviso de carga y de error de conexión, igual en todas las pantallas
let cargasGlobal = 0


function mostrarCargando() {
    cargasGlobal++
    mostrarAviso('Cargando…', false)
}


function ocultarCargando() {
    const aviso = document.getElementById('page-status')

    cargasGlobal--

    if (aviso && cargasGlobal <= 0 && !aviso.classList.contains('error')) {
        aviso.remove()
    }
}


function mostrarErrorConexion() {
    mostrarAviso('No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.', true)
}


function mostrarAviso(texto, error) {
    let aviso = document.getElementById('page-status')

    if (!aviso) {
        aviso = document.createElement('div')
        aviso.id = 'page-status'
        document.body.appendChild(aviso)
    }

    // un error se queda a la vista hasta que se reintente
    if (aviso.classList.contains('error')) {
        return
    }

    aviso.className = error ? 'page-status error' : 'page-status'
    aviso.setAttribute('role', error ? 'alert' : 'status')
    aviso.innerHTML = `<span>${texto}</span>`

    if (error) {
        aviso.innerHTML += '<button class="btn btn-primary btn-sm" type="button" onclick="window.location.reload()">Reintentar</button>'
    }
}
