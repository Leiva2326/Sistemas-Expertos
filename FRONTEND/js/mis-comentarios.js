const estadoGlobal = obtenerParametro('estado')
let recibidosGlobal = []
let escritosGlobal = []


async function obtenerMisComentarios() {

    const URL_RECIBIDOS = '/api/comments/me'
    const URL_ESCRITOS = '/api/comments/written'

    await sesionCargada

    if (!usuarioGlobal) {
        return
    }

    mostrarCargando()

    try {
        const responseRecibidos = await fetch(URL_RECIBIDOS, {
            method: 'GET'
        })
        const responseEscritos = await fetch(URL_ESCRITOS, {
            method: 'GET'
        })

        const recibidos = await responseRecibidos.json()
        const escritos = await responseEscritos.json()
        ocultarCargando()

        if (recibidos.success === false || escritos.success === false) {
            return
        }

        recibidosGlobal = recibidos.data
        escritosGlobal = escritos.data
        mostrarTotales()

        if (estadoGlobal === 'escritos') {
            mostrarEscritos()
        } else {
            mostrarRecibidos()
        }

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function mostrarTotales() {
    const ocultos = recibidosGlobal.filter((comentario) => comentario.status === 'hidden').length

    document.getElementById('count-all').textContent = recibidosGlobal.length
    document.getElementById('count-visible').textContent = recibidosGlobal.length - ocultos
    document.getElementById('count-hidden').textContent = ocultos
    document.getElementById('count-written').textContent = escritosGlobal.length

    const pestana = document.getElementById(`tab-${estadoGlobal}`) || document.getElementById('tab-todos')
    pestana.classList.add('active')
}


function mostrarVacio(titulo, texto, enlace, href) {
    document.getElementById('empty-title').textContent = titulo
    document.getElementById('empty-text').textContent = texto
    document.getElementById('empty-link').textContent = enlace
    document.getElementById('empty-link').href = href
    document.getElementById('empty-link').hidden = enlace === ''
    document.getElementById('comments-empty').hidden = false
    document.getElementById('comments-section').hidden = true
}


function mostrarTabla(filas) {
    document.getElementById('comments-table-body').innerHTML = filas
    document.getElementById('comments-empty').hidden = true
    document.getElementById('comments-section').hidden = false
}


async function mostrarRecibidos() {

    const URL = '/api/blogs/me'
    const estados = { visible: 'visible', oculto: 'hidden' }
    const status = estados[estadoGlobal]

    if (recibidosGlobal.length === 0) {
        mostrarCargando()

        try {
            const response = await fetch(URL, {
                method: 'GET'
            })

            const data = await response.json()
            ocultarCargando()

            // sin blog no hay publicaciones que comentar
            if (data.success === true) {
                mostrarVacio('Todavía no tienes comentarios', 'Cuando los lectores comenten tus publicaciones, los verás aquí para responderlos.', '', '')
            } else {
                mostrarVacio('Todavía no tienes comentarios', 'Cuando crees tu blog y los lectores comenten tus publicaciones, los verás aquí.', 'Crear mi blog', 'blog.html')
            }

        } catch (error) {
            console.error(error)
            mostrarErrorConexion()
        }

        return
    }

    const comentarios = recibidosGlobal.filter((comentario) => !status || comentario.status === status)
    let filas = ''

    for (let comentario of comentarios) {
        const autor = comentario.authorId
        const propio = autor._id === usuarioGlobal._id

        filas += `<tr>
                      <td>
                        <div class="d-flex align-items-start gap-2">
                          ${crearAvatar(autor, 'avatar-sm')}
                          <div><b>${propio ? 'Tú' : limpiar(autor.name)}</b>${comentario.parentId ? '<small class="text-muted"> respondió</small>' : ''}<br><span>${limpiar(comentario.body)}</span></div>
                        </div>
                      </td>
                      <td>${limpiar(comentario.postId.title)}</td>
                      <td class="text-nowrap">${formatearFecha(comentario.createdAt)}</td>
                      <td>${crearEstado(comentario)}</td>
                      <td class="text-end text-nowrap">${crearAcciones(comentario)}</td>
                    </tr>`
    }

    if (comentarios.length === 0) {
        filas = '<tr><td class="text-muted" colspan="5">No hay comentarios para mostrar</td></tr>'
    }

    mostrarTabla(filas)
}


function mostrarEscritos() {
    let filas = ''

    if (escritosGlobal.length === 0) {
        mostrarVacio('Todavía no has comentado', 'Los comentarios que escribas en las publicaciones aparecerán aquí.', 'Ir a Explorar', '../explorar.html')
        return
    }

    for (let comentario of escritosGlobal) {
        const publicacion = comentario.postId
        let acciones = ''

        if (publicacion.status === 'published' && comentario.status === 'visible') {
            acciones += `<a class="btn btn-outline-secondary btn-sm" href="../articulo.html?slug=${publicacion.slug}#comentarios">Ver</a> `
        }

        acciones += `<button class="btn btn-outline-secondary btn-sm" type="button" onclick="pedirEliminar('${comentario._id}')">Eliminar</button>`

        filas += `<tr>
                      <td>${comentario.parentId ? '<small class="text-muted">Respuesta</small>' : ''}<span>${limpiar(comentario.body)}</span></td>
                      <td>${limpiar(publicacion.title)}</td>
                      <td class="text-nowrap">${formatearFecha(comentario.createdAt)}</td>
                      <td>${crearEstado(comentario)}</td>
                      <td class="text-end text-nowrap">${acciones}</td>
                    </tr>`
    }

    mostrarTabla(filas)
}


function crearEstado(comentario) {
    if (comentario.status === 'visible') {
        return '<span class="status published">Visible</span>'
    }

    return '<span class="status archived">Oculto</span>'
}


function crearAcciones(comentario) {
    const publicacion = comentario.postId
    let acciones = ''

    // solo se puede responder en publicaciones que están a la vista
    if (publicacion.status === 'published' && comentario.status === 'visible') {
        acciones += `<a class="btn btn-outline-secondary btn-sm" href="../articulo.html?slug=${publicacion.slug}#comentarios">Responder</a> `
    }

    if (comentario.status === 'visible') {
        acciones += `<button class="btn btn-outline-secondary btn-sm" type="button" onclick="cambiarEstado('${comentario._id}', 'hidden')">Ocultar</button>`
    } else {
        acciones += `<button class="btn btn-outline-secondary btn-sm" type="button" onclick="cambiarEstado('${comentario._id}', 'visible')">Mostrar</button>`
    }

    return acciones
}


async function cambiarEstado(id, status) {

    const URL = `/api/comments/${id}/status`

    const body = {
        "status": status
    }

    try {
        const response = await fetch(URL, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()

        mostrarMensaje(data)
        obtenerMisComentarios()
        obtenerMenuAutor()

    } catch (error) {
        console.error(error)
        mostrarMensaje({ success: false, message: 'No se pudo conectar con el servidor' })
    }

}


function pedirEliminar(id) {
    const texto = 'El comentario se borrará para siempre. Si alguien lo respondió, también se borrarán las respuestas.'

    confirmar('Eliminar comentario', texto, () => eliminarComentario(id))
}


async function eliminarComentario(id) {

    const URL = `/api/comments/${id}`

    try {
        const response = await fetch(URL, {
            method: 'DELETE'
        })

        const data = await response.json()

        mostrarMensaje(data)
        obtenerMisComentarios()
        obtenerMenuAutor()

    } catch (error) {
        console.error(error)
        mostrarMensaje({ success: false, message: 'No se pudo conectar con el servidor' })
    }

}

obtenerMisComentarios()
