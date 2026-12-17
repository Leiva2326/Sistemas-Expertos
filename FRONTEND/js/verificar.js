const emailGlobal = obtenerParametro('email')


async function verificarCorreo(event) {

    event.preventDefault()

    const URL = '/api/auth/verify-email'
    const mensaje = document.getElementById('form-message')
    const boton = document.getElementById('verify-button')
    const code = document.getElementById('code').value

    mensaje.textContent = ''

    if (event.target.checkValidity() === false) {
        return
    }

    const body = {
        "email": emailGlobal,
        "code": code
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


async function reenviarCodigo() {

    const URL = '/api/auth/resend-verification'
    const mensaje = document.getElementById('form-message')

    const body = {
        "email": emailGlobal
    }

    try {
        const response = await fetch(URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()

        mensaje.textContent = data.success === true ? 'Te enviamos un código nuevo' : data.message
        mensaje.classList.toggle('text-danger', data.success === false)

    } catch (error) {
        console.error(error)
        mensaje.textContent = 'No se pudo conectar con el servidor'
    }

}

// sin correo en la dirección no hay nada que verificar
if (emailGlobal === '') {
    window.location.href = '/registro.html'
} else {
    document.getElementById('sent-email').textContent = emailGlobal
}
