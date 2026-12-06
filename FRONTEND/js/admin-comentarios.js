const estadoGlobal = obtenerParametro('estado')
let comentariosGlobal = []


async function obtenerComentarios() {

    const URL = '/api/comments/all'

    await sesionCargada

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

        comentariosGlobal = data.data

        if (comentariosGlobal.length === 0) {
            document.getElementById('comments-empty').hidden = false
            return
        }

        document.getElementById('comments-section').hidden = false
        mostrarTotales()
        mostrarComentarios()

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function mostrarTotales() {
    document.getElementById('count-all').textContent = comentariosGlobal.length
    document.getElementById('count-reported').textContent = comentariosGlobal.filter((comentario) => comentario.reportCount > 0).length
    document.getElementById('count-hidden').textContent = comentariosGlobal.filter((comentario) => comentario.status === 'hidden').length

    marcarPestana(`tab-${estadoGlobal || 'todos'}`)
}


function filtrarComentarios() {
    const orden = document.getElementById('order').value

    const comentarios = comentariosGlobal.filter((comentario) =>
        (estadoGlobal !== 'reportado' || comentario.reportCount > 0) &&
        (estadoGlobal !== 'oculto' || comentario.status === 'hidden') &&
        buscarTexto([comentario.body, comentario.authorId.name, comentario.authorId.username])
    )

    if (orden === 'reportes') {
        comentarios.sort((a, b) => b.reportCount - a.reportCount)
    } else if (orden === 'antiguos') {
        comentarios.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    } else {
        comentarios.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }

    return comentarios
}


function mostrarComentarios() {
    const contenedor = document.getElementById('comments-table-body')
    const comentarios = filtrarComentarios()

    contenedor.innerHTML = ''

    for (let comentario of comentarios) {
        const visible = comentario.status === 'visible'
        const publicacion = comentario.postId
        let acciones = ''

        if (visible && publicacion.status === 'published') {
            acciones += `<a class="btn btn-outline-secondary btn-sm" href="../articulo.html?slug=${publicacion.slug}#comentarios">Ver</a> `
        }

        if (visible) {
            acciones += `<button class="btn btn-outline-secondary btn-sm" type="button" onclick="cambiarEstado('${comentario._id}', 'hidden')">Ocultar</button>`
        } else {
            acciones += `<button class="btn btn-outline-secondary btn-sm" type="button" onclick="cambiarEstado('${comentario._id}', 'visible')">Mostrar</button>`
        }

        const fila = `<tr>
                      <td>
                        <div class="d-flex align-items-start gap-2">
                          ${crearAvatar(comentario.authorId, 'avatar-sm')}
                          <div><b>${limpiar(comentario.authorId.name)}</b><br><span>${limpiar(comentario.body)}</span></div>
                        </div>
                      </td>
                      <td>${limpiar(publicacion.title)}</td>
                      <td class="text-nowrap">${formatearFecha(comentario.createdAt)}</td>
                      <td>${comentario.reportCount}</td>
                      <td><span class="status ${visible ? 'published' : 'archived'}">${visible ? 'Visible' : 'Oculto'}</span></td>
                      <td class="text-end text-nowrap">${acciones}</td>
                    </tr>`
        contenedor.innerHTML += fila
    }

    if (comentarios.length === 0) {
        contenedor.innerHTML = '<tr><td class="text-muted" colspan="6">No hay comentarios para mostrar</td></tr>'
    }
}


function cambiarEstado(id, status) {
    const URL = `/api/comments/${id}/status`

    const body = {
        "status": status
    }

    if (status === 'hidden') {
        confirmar('Ocultar comentario', 'El comentario dejará de verse en la publicación y sus reportes pendientes quedarán resueltos. Puedes volver a mostrarlo cuando quieras.', () => enviarCambio(URL, body, obtenerComentarios))
    } else {
        enviarCambio(URL, body, obtenerComentarios)
    }
}

obtenerComentarios()
