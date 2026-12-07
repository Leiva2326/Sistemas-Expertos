const estadoGlobal = obtenerParametro('estado')
let blogsGlobal = []


async function obtenerBlogs() {

    const URL = '/api/blogs/all'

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

        blogsGlobal = data.data

        if (blogsGlobal.length === 0) {
            document.getElementById('blogs-empty').hidden = false
            return
        }

        document.getElementById('blogs-section').hidden = false
        mostrarTotales()
        mostrarBlogs()

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function mostrarTotales() {
    const inactivos = blogsGlobal.filter((blog) => blog.status === 'inactive').length

    document.getElementById('count-all').textContent = blogsGlobal.length
    document.getElementById('count-active').textContent = blogsGlobal.length - inactivos
    document.getElementById('count-inactive').textContent = inactivos

    marcarPestana(`tab-${estadoGlobal || 'todos'}`)
}


function filtrarBlogs() {
    const estados = { activo: 'active', inactivo: 'inactive' }
    const status = estados[estadoGlobal]
    const orden = document.getElementById('order').value

    const blogs = blogsGlobal.filter((blog) =>
        (!status || blog.status === status) && buscarTexto([blog.name, blog.ownerId.name, blog.ownerId.username])
    )

    if (orden === 'nombre') {
        blogs.sort((a, b) => a.name.localeCompare(b.name))
    } else if (orden === 'publicaciones') {
        blogs.sort((a, b) => b.postCount - a.postCount)
    } else {
        blogs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }

    return blogs
}


function mostrarBlogs() {
    const contenedor = document.getElementById('blogs-table-body')
    const blogs = filtrarBlogs()

    contenedor.innerHTML = ''

    for (let blog of blogs) {
        const activo = blog.status === 'active'
        // si el autor está desactivado, su blog tampoco se ve
        const visible = activo && blog.ownerId.status === 'active'
        let acciones = ''

        if (visible) {
            acciones += `<a class="btn btn-outline-secondary btn-sm" href="../blog.html?slug=${blog.slug}">Ver blog</a> `
        }

        if (activo) {
            acciones += `<button class="btn btn-outline-secondary btn-sm" type="button" onclick="cambiarEstado('${blog._id}', 'inactive')">Desactivar</button>`
        } else {
            acciones += `<button class="btn btn-outline-secondary btn-sm" type="button" onclick="cambiarEstado('${blog._id}', 'active')">Reactivar</button>`
        }

        const fila = `<tr>
                      <td>
                        <div class="post-cell d-flex align-items-center gap-3">
                          <img class="cover" src="${limpiar(blog.coverUrl || PORTADA)}" alt="">
                          <div><b>${limpiar(blog.name)}</b><small>${limpiar(blog.description || 'Sin descripción')}</small></div>
                        </div>
                      </td>
                      <td>${limpiar(blog.ownerId.name)}${blog.ownerId.status === 'inactive' ? '<small class="text-muted">Cuenta desactivada</small>' : ''}</td>
                      <td>${blog.postCount}</td>
                      <td><span class="status ${activo ? 'published' : 'archived'}">${activo ? 'Activo' : 'Desactivado'}</span></td>
                      <td class="text-nowrap">${formatearFecha(blog.createdAt)}</td>
                      <td class="text-end text-nowrap">${acciones}</td>
                    </tr>`
        contenedor.innerHTML += fila
    }

    if (blogs.length === 0) {
        contenedor.innerHTML = '<tr><td class="text-muted" colspan="6">No hay blogs para mostrar</td></tr>'
    }

    mostrarConteo(blogs.length, blogsGlobal.length)
}


function cambiarEstado(id, status) {
    const blog = blogsGlobal.find((blog) => blog._id === id)
    const URL = `/api/blogs/${id}/status`

    const body = {
        "status": status
    }

    if (status === 'inactive') {
        confirmar('Desactivar blog', `${blog.name} y sus publicaciones dejarán de verse en el sitio. Puedes reactivarlo cuando quieras.`, () => enviarCambio(URL, body, obtenerBlogs))
    } else {
        enviarCambio(URL, body, obtenerBlogs)
    }
}

obtenerBlogs()
