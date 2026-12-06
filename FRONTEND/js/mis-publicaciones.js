const estadoGlobal = obtenerParametro('estado')
let publicacionesGlobal = []


async function obtenerMisPublicaciones() {

    const URL = '/api/posts/me'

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

        if (data.success === false) {
            return
        }

        publicacionesGlobal = data.data

        if (publicacionesGlobal.length === 0) {
            mostrarVacio()
        } else {
            document.getElementById('posts-section').hidden = false
            mostrarTotales()
            mostrarPublicaciones()
        }

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


async function mostrarVacio() {

    const URL = '/api/blogs/me'

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()

        if (data.success === true) {
            document.getElementById('empty-text').textContent = 'Escribe la primera. Puedes guardarla como borrador y publicarla cuando esté lista.'
            document.getElementById('empty-link').textContent = 'Nueva publicación'
            document.getElementById('empty-link').href = 'editor.html'
        }

        document.getElementById('posts-empty').hidden = false

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function contarPorEstado(status) {
    return publicacionesGlobal.filter((publicacion) => publicacion.status === status).length
}


function mostrarTotales() {
    document.getElementById('count-all').textContent = publicacionesGlobal.length
    document.getElementById('count-published').textContent = contarPorEstado('published')
    document.getElementById('count-draft').textContent = contarPorEstado('draft')
    document.getElementById('count-archived').textContent = contarPorEstado('archived')

    const pestana = document.getElementById(`tab-${estadoGlobal}`) || document.getElementById('tab-todas')
    pestana.classList.add('active')
}


function filtrarPublicaciones() {
    const estados = { publicado: 'published', borrador: 'draft', archivado: 'archived' }
    const status = estados[estadoGlobal]
    const texto = document.getElementById('search').value.trim().toLowerCase()
    const orden = document.getElementById('order').value

    const publicaciones = publicacionesGlobal.filter((publicacion) =>
        (!status || publicacion.status === status) && publicacion.title.toLowerCase().includes(texto)
    )

    if (orden === 'gustadas') {
        publicaciones.sort((a, b) => b.likes - a.likes)
    } else if (orden === 'antiguas') {
        publicaciones.sort((a, b) => new Date(obtenerFecha(a)) - new Date(obtenerFecha(b)))
    } else {
        publicaciones.sort((a, b) => new Date(obtenerFecha(b)) - new Date(obtenerFecha(a)))
    }

    return publicaciones
}


// los borradores todavía no tienen fecha de publicación
function obtenerFecha(publicacion) {
    if (publicacion.status === 'draft') {
        return publicacion.updatedAt
    }

    return publicacion.publishedAt || publicacion.updatedAt
}


function mostrarPublicaciones() {
    const contenedor = document.getElementById('posts-table-body')
    const publicaciones = filtrarPublicaciones()
    const estados = { published: 'Publicada', draft: 'Borrador', archived: 'Archivada', hidden: 'Oculta' }

    contenedor.innerHTML = ''

    for (let publicacion of publicaciones) {
        let detalle = publicacion.categoryId ? publicacion.categoryId.name : 'Sin categoría'

        for (let etiqueta of publicacion.tags) {
            detalle += ` #${etiqueta}`
        }

        const fila = `<tr>
                      <td>
                        <div class="post-cell d-flex align-items-center gap-3">
                          <img class="cover" src="${limpiar(publicacion.coverUrl || PORTADA)}" alt="">
                          <div><b>${limpiar(publicacion.title)}</b><small>${limpiar(detalle)}</small></div>
                        </div>
                      </td>
                      <td><span class="status ${publicacion.status}">${estados[publicacion.status]}</span></td>
                      <td class="text-nowrap">${formatearFecha(obtenerFecha(publicacion))}</td>
                      <td class="text-end">${publicacion.likes}</td>
                      <td class="text-end text-nowrap">${crearAcciones(publicacion)}</td>
                    </tr>`
        contenedor.innerHTML += fila
    }

    if (publicaciones.length === 0) {
        contenedor.innerHTML = '<tr><td class="text-muted" colspan="5">No hay publicaciones para mostrar</td></tr>'
    }

    document.getElementById('shown').textContent = publicaciones.length
    document.getElementById('total').textContent = publicacionesGlobal.length
}


function crearAcciones(publicacion) {
    let opciones = ''

    if (publicacion.status === 'hidden') {
        return '<small class="text-muted">La ocultó el administrador</small>'
    }

    if (publicacion.status === 'published') {
        opciones += `<li><a class="dropdown-item" href="../articulo.html?slug=${publicacion.slug}">Ver publicación</a></li>`
    } else {
        opciones += `<li><button class="dropdown-item" type="button" onclick="cambiarEstado('${publicacion._id}', 'published')">Publicar</button></li>`
    }

    if (publicacion.status !== 'draft') {
        opciones += `<li><button class="dropdown-item" type="button" onclick="cambiarEstado('${publicacion._id}', 'draft')">Pasar a borrador</button></li>`
    }

    if (publicacion.status !== 'archived') {
        opciones += `<li><button class="dropdown-item text-danger" type="button" onclick="pedirArchivar('${publicacion._id}')">Archivar</button></li>`
    }

    return `<a class="btn btn-outline-secondary btn-sm" href="editor.html?id=${publicacion._id}">Editar</a>
                        <div class="dropdown d-inline-block">
                          <button class="btn btn-outline-secondary btn-sm" type="button" data-bs-toggle="dropdown" data-bs-popper-config='{"strategy":"fixed"}' aria-expanded="false">Más</button>
                          <ul class="dropdown-menu dropdown-menu-end">${opciones}</ul>
                        </div>`
}


async function cambiarEstado(id, status) {

    const URL = `/api/posts/${id}/status`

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
        obtenerMisPublicaciones()

    } catch (error) {
        console.error(error)
        mostrarMensaje({ success: false, message: 'No se pudo conectar con el servidor' })
    }

}


function pedirArchivar(id) {
    const publicacion = publicacionesGlobal.find((publicacion) => publicacion._id === id)
    const texto = `«${publicacion.title}» dejará de verse en tu blog y en Explorar. Podrás recuperarla desde la pestaña Archivadas.`

    confirmar('Archivar publicación', texto, () => cambiarEstado(id, 'archived'))
}

obtenerMisPublicaciones()
