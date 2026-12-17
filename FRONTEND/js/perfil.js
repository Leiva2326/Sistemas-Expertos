// sirve para el perfil del autor y del administrador
let avatarUrlGlobal = ''


async function cargarPerfil() {

    await sesionCargada

    if (!usuarioGlobal) {
        return
    }

    avatarUrlGlobal = usuarioGlobal.avatarUrl || ''

    document.getElementById('profile-name').value = usuarioGlobal.name
    document.getElementById('profile-username').value = usuarioGlobal.username
    document.getElementById('profile-bio').value = usuarioGlobal.bio || ''
    document.getElementById('profile-email').value = usuarioGlobal.email

    mostrarFoto()
    actualizarFormulario('profile-form')
}


function mostrarFoto() {
    const foto = document.getElementById('preview-avatar')

    if (avatarUrlGlobal) {
        foto.style.backgroundImage = `url('${avatarUrlGlobal}')`
        foto.textContent = ''
    } else {
        foto.style.backgroundImage = ''
        foto.textContent = obtenerIniciales(usuarioGlobal.name)
    }
}


async function guardarPerfil(event) {

    event.preventDefault()

    const URL = '/api/users/me'
    const boton = document.getElementById('profile-button')
    const foto = document.getElementById('profile-avatar')
    const name = document.getElementById('profile-name').value
    const username = document.getElementById('profile-username').value
    const bio = document.getElementById('profile-bio').value

    document.getElementById('form-message').textContent = ''

    if (event.target.checkValidity() === false) {
        return
    }

    boton.disabled = true

    try {
        if (foto.files.length > 0) {
            const imagen = await subirImagen(foto.files[0])

            if (imagen.success === false) {
                mostrarMensaje(imagen)
                boton.disabled = false
                return
            }

            avatarUrlGlobal = imagen.data.url
            foto.value = ''
        }

        const body = {
            "name": name,
            "username": username,
            "bio": bio,
            "avatarUrl": avatarUrlGlobal
        }

        const response = await fetch(URL, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()

        if (data.success === true) {
            usuarioGlobal = data.data
            mostrarUsuario()
        }

        mostrarMensaje(data)

    } catch (error) {
        console.error(error)
        mostrarMensaje({ success: false, message: 'No se pudo conectar con el servidor' })
    }

    boton.disabled = false

}


async function cambiarContrasena(event) {

    event.preventDefault()

    const URL = '/api/auth/change-password'
    const mensaje = document.getElementById('password-message')
    const boton = document.getElementById('password-button')
    const currentPassword = document.getElementById('current-password').value
    const newPassword = document.getElementById('new-password').value

    mensaje.textContent = ''

    if (event.target.checkValidity() === false) {
        return
    }

    const body = {
        "currentPassword": currentPassword,
        "newPassword": newPassword
    }

    boton.disabled = true

    try {
        const response = await fetch(URL, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()

        mensaje.textContent = data.message
        mensaje.classList.toggle('text-danger', data.success === false)

        if (data.success === true) {
            event.target.reset()
            event.target.classList.remove('was-validated')
        }

    } catch (error) {
        console.error(error)
        mensaje.textContent = 'No se pudo conectar con el servidor'
    }

    boton.disabled = false

}

cargarPerfil()
