let usuarioGlobal = null
const pagina = window.location.pathname


async function obtenerSesion() {

    const URL = '/api/auth/me'

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()

        if (data.success === true) {
            usuarioGlobal = data.data
        }

        if (pagina.includes('/panel/') || pagina.includes('/admin/')) {
            verificarPanel()
        } else if (pagina.includes('login.html') || pagina.includes('registro.html')) {
            if (usuarioGlobal) {
                entrar(usuarioGlobal.role)
            }
        } else if (usuarioGlobal) {
            mostrarMenu()
        }

    } catch (error) {
        console.error(error)
    }

}


function entrar(role) {
    if (role === 'admin') {
        window.location.href = '/admin/index.html'
    } else {
        window.location.href = '/explorar.html'
    }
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
        window.location.href = '/explorar.html'
    }
}


function mostrarUsuario() {
    const avatar = document.getElementById('user-avatar')

    if (usuarioGlobal.avatarUrl) {
        avatar.style.backgroundImage = `url('${usuarioGlobal.avatarUrl}')`
    } else {
        avatar.textContent = obtenerIniciales(usuarioGlobal.name)
    }

    document.getElementById('user-name').textContent = usuarioGlobal.name
}


function mostrarMenu() {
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

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const resumen = data.data

        if (data.success === true) {
            document.getElementById('new-comments').textContent = resumen.newComments

            if (resumen.blog) {
                document.getElementById('sidebar-blog').textContent = resumen.blog.name
                document.getElementById('sidebar-note').hidden = true
                document.getElementById('link-posts').classList.remove('disabled')
                document.getElementById('link-comments').classList.remove('disabled')
                document.getElementById('link-editor').classList.remove('disabled')
            }
        }

    } catch (error) {
        console.error(error)
    }

}


async function obtenerMenuAdmin() {

    const URL = '/api/summary/admin'

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const resumen = data.data

        if (data.success === true) {
            document.getElementById('reported-comments').textContent = resumen.reportedComments
            document.getElementById('pending-reports').textContent = resumen.pendingReports
        }

    } catch (error) {
        console.error(error)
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
