async function registrarUsuario(event) {

    event.preventDefault()

    const URL = '/api/auth/register'
    const mensaje = document.getElementById('form-message')
    const name = document.getElementById('name').value
    const username = document.getElementById('username').value
    const email = document.getElementById('email').value
    const password = document.getElementById('password').value

    mensaje.textContent = ''

    if (event.target.checkValidity() === false) {
        return
    }

    const body = {
        "name": name,
        "username": username,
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
            // antes de entrar hay que verificar el correo con el código que se envió
            window.location.href = '/verificar.html?email=' + encodeURIComponent(email)
        } else {
            mensaje.textContent = data.message
        }

    } catch (error) {
        console.error(error)
        mensaje.textContent = 'No se pudo conectar con el servidor'
    }

}
