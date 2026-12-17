async function iniciarSesion(event) {

    event.preventDefault()

    const URL = '/api/auth/login'
    const mensaje = document.getElementById('form-message')
    const email = document.getElementById('email').value
    const password = document.getElementById('password').value

    mensaje.textContent = ''

    if (event.target.checkValidity() === false) {
        return
    }

    const body = {
        "email": email,
        "password": password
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

        if (data.success === true) {
            entrar()
        } else if (data.data && data.data.needsVerification) {
            window.location.href = '/verificar.html?email=' + encodeURIComponent(email)
        } else {
            mensaje.textContent = data.message
        }

    } catch (error) {
        console.error(error)
        mensaje.textContent = 'No se pudo conectar con el servidor'
    }

}
