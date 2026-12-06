const estadoGlobal = obtenerParametro('estado')
let publicacionesGlobal = []


async function obtenerPublicaciones() {

    const URL = '/api/posts/all'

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

        publicacionesGlobal = data.data

        if (publicacionesGlobal.length === 0) {
            document.getElementById('posts-empty').hidden = false
            return
        }

        document.getElementById('posts-section').hidden = false
        mostrarTotales()
        mostrarPublicaciones()

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function mostrarTotales() {
    document.getElementById('count-all').textContent = publicacionesGlobal.length
    document.getElementById('count-published').textContent = publicacionesGlobal.filter((publicacion) => publicacion.status === 'published').length
    document.getElementById('count-reported').textContent = publicacionesGlobal.filter((publicacion) => publicacion.reportCount > 0).length
    document.getElementById('count-hidden').textContent = publicacionesGlobal.filter((publicacion) => publicacion.status === 'hidden').length

    marcarPestana(`tab-${estadoGlobal || 'todas'}`)
}


function filtrarPublicaciones() {
    const orden = document.getElementById('order').value

    const publicaciones = publicacionesGlobal.filter((publicacion) =>
        (estadoGlobal !== 'publicado' || publicacion.status === 'published') &&
        (estadoGlobal !== 'reportado' || publicacion.reportCount > 0) &&
        (estadoGlobal !== 'oculto' || publicacion.status === 'hidden') &&
        buscarTexto([publicacion.title, publicacion.authorId.name, publicacion.authorId.username])
    )

    if (orden === 'reportes') {
        publicaciones.sort((a, b) => b.reportCount - a.reportCount)
    } else if (orden === 'antiguas') {
        publicaciones.sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt))
    } else {
        publicaciones.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    }

    return publicaciones
}


function mostrarPublicaciones() {
    const contenedor = document.getElementById('posts-table-body')
    const publicaciones = filtrarPublicaciones()

    contenedor.innerHTML = ''

    for (let publicacion of publicaciones) {
        const publicada = publicacion.status === 'published'
        const detalle = `${publicacion.blogId ? publicacion.blogId.name : 'Sin blog'}, ${publicacion.categoryId ? publicacion.categoryId.name : 'Sin categoría'}`
        let acciones = ''

        if (publicada) {
            acciones += `<a class="btn btn-outline-secondary btn-sm" href="../articulo.html?slug=${publicacion.slug}">Ver</a> `
            acciones += `<button class="btn btn-outline-secondary btn-sm" type="button" onclick="moderar('${publicacion._id}', 'hidden')">Ocultar</button>`
        } else {
            acciones += `<button class="btn btn-outline-secondary btn-sm" type="button" onclick="moderar('${publicacion._id}', 'published')">Volver a mostrar</button>`
        }

        const fila = `<tr>
                      <td>
                        <div class="post-cell d-flex align-items-center gap-3">
                          <img class="cover" src="${limpiar(publicacion.coverUrl || PORTADA)}" alt="">
                          <div><b>${limpiar(publicacion.title)}</b><small>${limpiar(detalle)}</small></div>
                        </div>
                      </td>
                      <td>${limpiar(publicacion.authorId.name)}</td>
                      <td><span class="status ${publicacion.status}">${publicada ? 'Publicada' : 'Oculta'}</span></td>
                      <td class="text-nowrap">${formatearFecha(publicacion.publishedAt)}</td>
                      <td>${publicacion.reportCount}</td>
                      <td class="text-end text-nowrap">${acciones}</td>
                    </tr>`
        contenedor.innerHTML += fila
    }

    if (publicaciones.length === 0) {
        contenedor.innerHTML = '<tr><td class="text-muted" colspan="6">No hay publicaciones para mostrar</td></tr>'
    }

    mostrarConteo(publicaciones.length, publicacionesGlobal.length)
}


function moderar(id, status) {
    const publicacion = publicacionesGlobal.find((publicacion) => publicacion._id === id)
    const URL = `/api/posts/${id}/moderate`

    const body = {
        "status": status
    }

    if (status === 'hidden') {
        confirmar('Ocultar publicación', `«${publicacion.title}» dejará de verse en el sitio y sus reportes pendientes quedarán resueltos. Puedes volver a mostrarla cuando quieras.`, () => enviarCambio(URL, body, obtenerPublicaciones))
    } else {
        enviarCambio(URL, body, obtenerPublicaciones)
    }
}

obtenerPublicaciones()
