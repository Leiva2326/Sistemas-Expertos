let publicacionGlobal = null
let parentIdGlobal = null
let reporteGlobal = null


async function obtenerPublicacion() {

    const slug = obtenerParametro('slug')
    const URL = `/api/posts/${encodeURIComponent(slug)}`

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()

        if (slug === '' || data.success === false) {
            document.getElementById('article-empty').hidden = false
            return
        }

        publicacionGlobal = data.data
        mostrarPublicacion(publicacionGlobal)

        await sesionCargada
        mostrarOpciones()
        obtenerMeGusta()
        obtenerComentarios()

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function mostrarPublicacion(publicacion) {
    const autor = publicacion.authorId
    const blog = publicacion.blogId
    const contenido = document.getElementById('article-content')
    const etiquetas = document.getElementById('article-tags')

    document.title = `${publicacion.title} · MJL`
    document.getElementById('article-title').textContent = publicacion.title
    document.getElementById('article-excerpt').textContent = publicacion.excerpt
    document.getElementById('article-avatar').innerHTML = crearAvatar(autor, '')
    document.getElementById('article-author').textContent = autor.name
    document.getElementById('article-author').href = `autor.html?usuario=${encodeURIComponent(autor.username)}`
    document.getElementById('article-date').textContent = formatearFecha(publicacion.publishedAt)
    document.getElementById('article-blog').textContent = blog.name
    document.getElementById('article-blog').href = `blog.html?slug=${blog.slug}`

    if (publicacion.categoryId) {
        document.getElementById('article-category').textContent = publicacion.categoryId.name
        document.getElementById('article-category').href = `explorar.html?categoria=${publicacion.categoryId.slug}`
    }

    if (publicacion.coverUrl) {
        document.getElementById('article-cover').src = publicacion.coverUrl
    } else {
        document.getElementById('article-cover').hidden = true
    }

    for (let parrafo of publicacion.content.split('\n')) {
        if (parrafo.trim() !== '') {
            contenido.innerHTML += `<p>${limpiar(parrafo)}</p>`
        }
    }

    for (let etiqueta of publicacion.tags) {
        etiquetas.innerHTML += `<a href="explorar.html?etiqueta=${encodeURIComponent(etiqueta)}">#${limpiar(etiqueta)}</a>`
    }

    document.getElementById('author-avatar').innerHTML = crearAvatar(autor, 'avatar-lg')
    document.getElementById('author-name').textContent = autor.name
    document.getElementById('author-bio').textContent = autor.bio
    document.getElementById('author-blog').href = `blog.html?slug=${blog.slug}`
    document.getElementById('article-view').hidden = false
}


function mostrarOpciones() {
    if (usuarioGlobal) {
        document.getElementById('comment-invite').classList.add('d-none')
        document.getElementById('comment-form').hidden = false
        document.getElementById('report-post').hidden = usuarioGlobal._id === publicacionGlobal.authorId._id
    }
}


async function obtenerMeGusta() {

    const URL = `/api/reactions/post/${publicacionGlobal._id}`

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()

        if (data.success === true) {
            document.getElementById('likes').textContent = data.data.likes
            document.getElementById('like-post').checked = data.data.liked
        }

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


async function cambiarMeGusta() {

    const URL = `/api/reactions/post/${publicacionGlobal._id}`

    // sin sesión se avisa en vez de mandar directo al login
    if (!usuarioGlobal) {
        document.getElementById('like-post').checked = false
        confirmar('Iniciar sesión', 'Para dar me gusta necesitas iniciar sesión. Si todavía no tienes cuenta, puedes crearla desde ahí.', () => window.location.href = 'login.html')
        return
    }

    try {
        await fetch(URL, {
            method: 'POST'
        })

        obtenerMeGusta()

    } catch (error) {
        console.error(error)
    }

}


async function obtenerComentarios() {

    const URL = `/api/comments/post/${publicacionGlobal._id}`
    const contenedor = document.getElementById('comment-list')

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()

        if (data.success === false) {
            return
        }

        contenedor.innerHTML = ''

        for (let comentario of data.data) {
            let respuestas = ''

            for (let respuesta of comentario.replies) {
                respuestas += crearFilaComentario(respuesta, '')
            }

            contenedor.innerHTML += crearFilaComentario(comentario, respuestas)
        }

        const total = data.total === 1 ? '1 comentario' : `${data.total} comentarios`

        document.getElementById('comment-count').textContent = total
        document.getElementById('comment-total').textContent = total
        document.getElementById('no-comments').hidden = data.total > 0

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function crearFilaComentario(comentario, respuestas) {
    const autor = comentario.authorId
    let insignia = ''
    let botones = ''

    if (autor._id === publicacionGlobal.authorId._id) {
        insignia = '<span class="author-tag">Autor</span>'
    }

    if (usuarioGlobal && !comentario.parentId) {
        botones += `<button type="button" data-nombre="${limpiar(autor.name)}" onclick="responderComentario('${comentario._id}', this.dataset.nombre)">Responder</button>`
    }

    if (usuarioGlobal && usuarioGlobal._id !== autor._id) {
        botones += `<button type="button" data-bs-toggle="modal" data-bs-target="#report-modal" onclick="prepararReporte('comment', '${comentario._id}')">Reportar</button>`
    }

    if (usuarioGlobal && usuarioGlobal._id === autor._id) {
        const respuestas = comentario.replies ? comentario.replies.length : 0
        botones += `<button type="button" onclick="pedirEliminar('${comentario._id}', ${respuestas})">Eliminar</button>`
    }

    return `<div class="comment">
                      ${crearAvatar(autor, 'avatar-sm')}
                      <div>
                        <div class="comment-header d-flex flex-wrap align-items-baseline gap-2 small"><b>${limpiar(autor.name)}</b>${insignia}<span>${formatearFecha(comentario.createdAt)}</span></div>
                        <p>${limpiar(comentario.body)}</p>
                        <div class="comment-actions d-flex gap-3 mt-2">${botones}</div>
                        ${respuestas === '' ? '' : `<div class="comment-replies">${respuestas}</div>`}
                      </div>
                    </div>`
}


function responderComentario(id, nombre) {
    parentIdGlobal = id
    document.getElementById('comment-label').textContent = `Responder a ${nombre}`
    document.getElementById('cancel-reply').hidden = false
    document.getElementById('comment-body').focus()
}


function cancelarRespuesta() {
    parentIdGlobal = null
    document.getElementById('comment-label').textContent = 'Escribe un comentario'
    document.getElementById('cancel-reply').hidden = true
}


async function crearComentario(event) {

    event.preventDefault()

    const URL = `/api/comments/post/${publicacionGlobal._id}`
    const comentario = document.getElementById('comment-body').value
    const mensaje = document.getElementById('comment-message')

    const body = {
        "body": comentario,
        "parentId": parentIdGlobal
    }

    mensaje.textContent = ''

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
            document.getElementById('comment-body').value = ''
            cancelarRespuesta()
            obtenerComentarios()
        } else {
            mensaje.textContent = data.message
        }

    } catch (error) {
        console.error(error)
        mensaje.textContent = 'No se pudo conectar con el servidor'
    }

}


function pedirEliminar(id, respuestas) {
    let texto = `El comentario y sus ${respuestas} respuestas se borrarán para siempre.`

    if (respuestas === 0) {
        texto = 'El comentario se borrará para siempre.'
    } else if (respuestas === 1) {
        texto = 'El comentario y su respuesta se borrarán para siempre.'
    }

    confirmar('Eliminar comentario', texto, () => eliminarComentario(id))
}


async function eliminarComentario(id) {

    const URL = `/api/comments/${id}`

    try {
        const response = await fetch(URL, {
            method: 'DELETE'
        })

        const data = await response.json()

        if (data.success === true) {
            cancelarRespuesta()
            obtenerComentarios()
        } else {
            document.getElementById('comment-message').textContent = data.message
        }

    } catch (error) {
        console.error(error)
        document.getElementById('comment-message').textContent = 'No se pudo conectar con el servidor'
    }

}


function prepararReporte(tipo, id) {
    reporteGlobal = {
        "targetType": tipo,
        "targetId": id
    }

    document.getElementById('report-reason').value = ''
    document.getElementById('report-message').textContent = ''
    document.getElementById('report-button').disabled = false
}


async function enviarReporte() {

    const URL = '/api/reports'
    const motivo = document.getElementById('report-reason').value
    const mensaje = document.getElementById('report-message')

    const body = {
        "targetType": reporteGlobal.targetType,
        "targetId": reporteGlobal.targetId,
        "reason": motivo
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

        mensaje.textContent = data.message
        mensaje.classList.toggle('text-danger', data.success === false)
        document.getElementById('report-button').disabled = data.success

    } catch (error) {
        console.error(error)
        mensaje.textContent = 'No se pudo conectar con el servidor'
    }

}

obtenerPublicacion()
