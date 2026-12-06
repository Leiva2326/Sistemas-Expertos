let blogGlobal = null


async function obtenerMiBlog() {

    const URL = '/api/blogs/me'

    await sesionCargada

    if (!usuarioGlobal) {
        return
    }

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()

        if (data.success === true) {
            mostrarBlog(data.data)
        }

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function mostrarBlog(blog) {
    blogGlobal = blog

    document.getElementById('blog-name').value = blog.name
    document.getElementById('blog-description').value = blog.description || ''
    document.getElementById('blog-button').textContent = 'Guardar cambios'
    document.getElementById('view-blog').href = `../blog.html?slug=${blog.slug}`
    document.getElementById('view-blog').hidden = false

    if (blog.status === 'inactive') {
        document.getElementById('blog-intro').textContent = 'El administrador desactivó tu blog, por ahora nadie más puede verlo'
    } else {
        document.getElementById('blog-intro').textContent = 'Así se presenta tu blog a los lectores'
    }

    if (blog.coverUrl) {
        mostrarPortada('blog-cover-preview', blog.coverUrl)
    }

    actualizarFormulario('blog-form')
}


async function guardarBlog(event) {

    event.preventDefault()

    const URL = blogGlobal ? '/api/blogs/me' : '/api/blogs'
    const mensaje = document.getElementById('form-message')
    const boton = document.getElementById('blog-button')
    const portada = document.getElementById('blog-cover')
    const name = document.getElementById('blog-name').value
    const description = document.getElementById('blog-description').value
    let coverUrl = blogGlobal ? blogGlobal.coverUrl : ''

    mensaje.textContent = ''

    if (event.target.checkValidity() === false) {
        return
    }

    boton.disabled = true

    try {
        if (portada.files.length > 0) {
            const imagen = await subirImagen(portada.files[0])

            if (imagen.success === false) {
                mostrarMensaje(imagen)
                boton.disabled = false
                return
            }

            coverUrl = imagen.data.url
        }

        const body = {
            "name": name,
            "description": description,
            "coverUrl": coverUrl
        }

        const response = await fetch(URL, {
            method: blogGlobal ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()

        if (data.success === true) {
            portada.value = ''
            mostrarBlog(data.data)
            obtenerMenuAutor()
        }

        mostrarMensaje(data)

    } catch (error) {
        console.error(error)
        mostrarMensaje({ success: false, message: 'No se pudo conectar con el servidor' })
    }

    boton.disabled = false

}

obtenerMiBlog()
