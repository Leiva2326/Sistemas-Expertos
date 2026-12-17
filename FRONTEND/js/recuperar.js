let emailGlobal = ''


async function pedirCodigo(event) {

    event.preventDefault()

    const mensaje = document.getElementById('form-message')
    const boton = document.getElementById('request-button')
    const email = document.getElementById('email').value

    mensaje.textContent = ''

    if (event.target.checkValidity() === false) {
        return
    }

    boton.disabled = true
    const data = await enviarCodigo(email)
    boton.disabled = false

    if (data.success === true) {
        emailGlobal = email
        document.getElementById('sent-email').textContent = email
        document.getElementById('request-form').hidden = true
        document.getElementById('reset-form').hidden = false
        document.getElementById('code').focus()
    } else {
        mensaje.textContent = data.message
    }

}


async function reenviarCodigo() {
    const mensaje = document.getElementById('reset-message')
    const data = await enviarCodigo(emailGlobal)

    mensaje.textContent = data.success === true ? 'Te enviamos un código nuevo' : data.message
    mensaje.classList.toggle('text-danger', data.success === false)
}


async function enviarCodigo(email) {

    const URL = '/api/auth/forgot-password'

    const body = {
        "email": email
    }

    try {
        const response = await fetch(URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        return await response.json()

    } catch (error) {
        console.error(error)
        return { success: false, message: 'No se pudo conectar con el servidor' }
    }

}


async function cambiarContrasena(event) {

    event.preventDefault()

    const URL = '/api/auth/reset-password'
    const mensaje = document.getElementById('reset-message')
    const boton = document.getElementById('reset-button')
    const code = document.getElementById('code').value
    const password = document.getElementById('password').value

    mensaje.textContent = ''

    if (event.target.checkValidity() === false) {
        return
    }

    const body = {
        "email": emailGlobal,
        "code": code,
        "password": password
    }

    boton.disabled = true

    try {
        const response = await fetch(URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()

        mensaje.textContent = data.message
        mensaje.classList.toggle('text-danger', data.success === false)

        if (data.success === true) {
            setTimeout(() => window.location.href = '/login.html', 2500)
            return
        }

    } catch (error) {
        console.error(error)
        mensaje.textContent = 'No se pudo conectar con el servidor'
    }

    boton.disabled = false

}
