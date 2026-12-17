// el Client ID de Google es público, por eso puede ir aquí
const GOOGLE_CLIENT_ID = '460657058344-81e8fahv9tqfiq3e7d1a9qmmeltp38g1.apps.googleusercontent.com'


function iniciarGoogle() {
    const contenedor = document.getElementById('google-button')

    google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: entrarConGoogle
    })

    google.accounts.id.renderButton(contenedor, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        locale: 'es',
        width: Math.min(contenedor.offsetWidth, 400)
    })
}


async function entrarConGoogle(respuesta) {

    const URL = '/api/auth/google'
    const mensaje = document.getElementById('form-message')

    mensaje.textContent = ''

    const body = {
        "credential": respuesta.credential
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
        } else {
            mensaje.textContent = data.message
        }

    } catch (error) {
        console.error(error)
        mensaje.textContent = 'No se pudo conectar con el servidor'
    }

}
