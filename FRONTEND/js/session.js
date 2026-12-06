let usuarioGlobal = null
const pagina = window.location.pathname


async function obtenerSesion() {

    const URL = '/api/auth/me'

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()

        if (data.success === true) {
            usuarioGlobal = data.data
        }

        if (pagina.includes('/panel/') || pagina.includes('/admin/')) {
            verificarPanel()
        } else if (pagina.includes('login.html') || pagina.includes('registro.html')) {
            if (usuarioGlobal) {
                entrar()
            }
        } else if (usuarioGlobal) {
            mostrarMenu()
        }

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


// al iniciar sesión todos llegan a explorar, el panel está en el menú
function entrar() {
    window.location.href = '/sugerencias.html'
}


function verificarPanel() {
    if (!usuarioGlobal) {
        window.location.href = '/login.html'
    } else if (pagina.includes('/panel/')) {
        mostrarUsuario()
        obtenerMenuAutor()
    } else if (usuarioGlobal.role === 'admin') {
        mostrarUsuario()
        obtenerMenuAdmin()
    } else {
        window.location.href = '/sugerencias.html'
    }
}


function mostrarUsuario() {
    const avatar = document.getElementById('user-avatar')

    if (usuarioGlobal.avatarUrl) {
        avatar.style.backgroundImage = `url('${usuarioGlobal.avatarUrl}')`
        avatar.textContent = ''
    } else {
        avatar.textContent = obtenerIniciales(usuarioGlobal.name)
    }

    document.getElementById('user-name').textContent = usuarioGlobal.name
}


// con sesión, el logo lleva a Sugerencias y se agrega al menú
function mostrarSugerencias() {
    const activo = pagina.includes('sugerencias.html') ? ' active' : ''

    document.querySelector('.site-header .logo').href = '/sugerencias.html'
    document.querySelector('#main-nav .navbar-nav').insertAdjacentHTML('afterbegin', `<li class="nav-item"><a class="nav-link${activo}" href="/sugerencias.html">Sugerencias</a></li>`)
}


function mostrarMenu() {
    // con sesión, el inicio oculta la presentación del sitio
    document.body.classList.add('logged-in')
    mostrarSugerencias()
    mostrarUsuario()
    document.getElementById('user-username').textContent = usuarioGlobal.username

    if (usuarioGlobal.role === 'admin') {
        document.getElementById('write-link').classList.add('d-none')
        document.getElementById('my-posts-link').classList.add('d-none')
        document.getElementById('panel-link').textContent = 'Administración'
        document.getElementById('panel-link').href = '/admin/index.html'
        document.getElementById('profile-link').href = '/admin/perfil.html'
    }

    for (let enlace of document.querySelectorAll('main a[href="registro.html"]')) {
        enlace.textContent = 'Ir a mi panel'
        enlace.href = document.getElementById('panel-link').href
    }

    document.getElementById('guest-actions').hidden = true
    document.getElementById('session-actions').hidden = false
}


async function obtenerMenuAutor() {

    const URL = '/api/summary/me'

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()
        const resumen = data.data

        if (data.success === true) {
            document.getElementById('new-comments').textContent = resumen.newComments

            if (resumen.blog) {
                document.getElementById('sidebar-blog').textContent = resumen.blog.name
                document.getElementById('sidebar-note').hidden = true
                document.getElementById('link-posts').classList.remove('disabled')
                document.getElementById('link-editor').classList.remove('disabled')
            }
        }

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


async function obtenerMenuAdmin() {

    const URL = '/api/summary/admin'

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()
        const resumen = data.data

        if (data.success === true) {
            document.getElementById('reported-comments').textContent = resumen.reportedComments
            document.getElementById('pending-reports').textContent = resumen.pendingReports
        }

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


async function cerrarSesion(event) {

    event.preventDefault()
    const URL = '/api/auth/logout'

    try {
        const response = await fetch(URL, {
            method: 'POST'
        })

        const data = await response.json()

        if (data.success === true) {
            window.location.href = '/index.html'
        }

    } catch (error) {
        console.error(error)
    }

}

const sesionCargada = obtenerSesion()
