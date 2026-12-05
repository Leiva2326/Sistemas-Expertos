const idGlobal = obtenerParametro('id')
let coverUrlGlobal = ''


async function cargarEditor() {

    const URL = '/api/blogs/me'

    await sesionCargada

    if (!usuarioGlobal) {
        return
    }

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()

        // sin blog no se puede publicar
        if (data.success === false) {
            window.location.href = 'blog.html'
            return
        }

        await obtenerCategorias()

        if (idGlobal !== '') {
            obtenerPublicacion()
        }

    } catch (error) {
        console.error(error)
    }

}


async function obtenerCategorias() {

    const URL = '/api/categories'
    const contenedor = document.getElementById('category')

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()

        for (let categoria of data.data) {
            contenedor.innerHTML += `<option value="${categoria._id}">${limpiar(categoria.name)}</option>`
        }

    } catch (error) {
        console.error(error)
    }

}


async function obtenerPublicacion() {

    const URL = `/api/posts/me/${encodeURIComponent(idGlobal)}`

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()

        if (data.success === true) {
            mostrarPublicacion(data.data)
        } else {
            mostrarMensaje(data)
            bloquearBotones(true)
        }

    } catch (error) {
        console.error(error)
    }

}


function mostrarPublicacion(publicacion) {
    const intro = document.getElementById('editor-intro')

    document.getElementById('editor-title').textContent = 'Editar publicación'
    document.getElementById('editor-step').textContent = 'Editar'
    document.getElementById('title').value = publicacion.title
    document.getElementById('category').value = publicacion.categoryId || ''
    document.getElementById('content').value = publicacion.content || ''
    document.getElementById('tags').value = publicacion.tags.join(', ')
    document.getElementById('excerpt').value = publicacion.excerpt || ''

    if (publicacion.coverUrl) {
        coverUrlGlobal = publicacion.coverUrl
        mostrarPortada('cover-preview', publicacion.coverUrl)
    }

    if (publicacion.status === 'published') {
        intro.textContent = 'Está publicada. Los cambios se verán al guardar.'
        document.getElementById('draft-button').textContent = 'Pasar a borrador'
        document.getElementById('publish-button').textContent = 'Guardar cambios'
    } else if (publicacion.status === 'archived') {
        intro.textContent = 'Está archivada. Puedes pasarla a borrador o publicarla otra vez.'
        document.getElementById('draft-button').textContent = 'Pasar a borrador'
    } else if (publicacion.status === 'hidden') {
        intro.textContent = 'El administrador ocultó esta publicación, por eso no se puede editar.'
        bloquearBotones(true)
    } else {
        intro.textContent = 'Es un borrador, solo tú puedes verlo.'
    }

    actualizarFormulario('editor-form')
}


function bloquearBotones(bloquear) {
    document.getElementById('draft-button').disabled = bloquear
    document.getElementById('publish-button').disabled = bloquear
}


async function guardarPublicacion(event) {

    event.preventDefault()

    const URL = idGlobal === '' ? '/api/posts' : `/api/posts/${idGlobal}`
    const status = event.submitter.value
    const portada = document.getElementById('cover')
    const title = document.getElementById('title').value
    const categoryId = document.getElementById('category').value
    const content = document.getElementById('content').value
    const tags = document.getElementById('tags').value
    const excerpt = document.getElementById('excerpt').value

    document.getElementById('form-message').textContent = ''

    // el borrador se puede guardar incompleto
    if (status === 'published' && event.target.checkValidity() === false) {
        return
    }

    bloquearBotones(true)

    try {
        if (portada.files.length > 0) {
            const imagen = await subirImagen(portada.files[0])

            if (imagen.success === false) {
                mostrarMensaje(imagen)
                bloquearBotones(false)
                return
            }

            coverUrlGlobal = imagen.data.url
            portada.value = ''
        }

        const body = {
            "title": title,
            "categoryId": categoryId,
            "content": content,
            "tags": tags,
            "excerpt": excerpt,
            "coverUrl": coverUrlGlobal,
            "status": status
        }

        const response = await fetch(URL, {
            method: idGlobal === '' ? 'POST' : 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()

        if (data.success === true && status === 'published') {
            window.location.href = `../articulo.html?slug=${data.data.slug}`
        } else if (data.success === true) {
            window.location.href = 'publicaciones.html?estado=borrador'
        } else {
            mostrarMensaje(data)
            bloquearBotones(false)
        }

    } catch (error) {
        console.error(error)
        mostrarMensaje({ success: false, message: 'No se pudo conectar con el servidor' })
        bloquearBotones(false)
    }

}

cargarEditor()
