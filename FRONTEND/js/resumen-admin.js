async function obtenerResumen() {

    const URL_RESUMEN = '/api/summary/admin'
    const URL_REPORTES = '/api/reports/all'
    const URL_USUARIOS = '/api/users/all'
    const URL_POSTS = '/api/posts/all'

    await sesionCargada

    mostrarCargando()

    try {
        const responseResumen = await fetch(URL_RESUMEN, {
            method: 'GET'
        })
        const responseReportes = await fetch(URL_REPORTES, {
            method: 'GET'
        })
        const responseUsuarios = await fetch(URL_USUARIOS, {
            method: 'GET'
        })
        const responsePosts = await fetch(URL_POSTS, {
            method: 'GET'
        })

        const resumen = await responseResumen.json()
        const reportes = await responseReportes.json()
        const usuarios = await responseUsuarios.json()
        const posts = await responsePosts.json()
        ocultarCargando()

        if (resumen.success === true) {
            mostrarTotales(resumen.data)
        }

        if (reportes.success === true) {
            mostrarReportes(reportes.data)
        }

        if (usuarios.success === true) {
            mostrarUsuarios(usuarios.data)
        }

        if (posts.success === true) {
            mostrarPublicaciones(posts.data)
        }

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function mostrarTotales(resumen) {
    document.getElementById('count-users').textContent = resumen.users
    document.getElementById('new-users-text').textContent = resumen.newUsers === 1 ? '1 nuevo esta semana' : `${resumen.newUsers} nuevos esta semana`
    document.getElementById('count-blogs').textContent = resumen.blogs
    document.getElementById('inactive-blogs-text').textContent = resumen.inactiveBlogs === 1 ? '1 desactivado' : `${resumen.inactiveBlogs} desactivados`
    document.getElementById('count-posts').textContent = resumen.posts
    document.getElementById('hidden-posts-text').textContent = resumen.hiddenPosts === 1 ? '1 oculta' : `${resumen.hiddenPosts} ocultas`
    document.getElementById('count-reports').textContent = resumen.pendingReports

    // los reportes sin revisar se resaltan porque requieren atención
    if (resumen.pendingReports > 0) {
        document.getElementById('metric-reports').classList.add('urgent')
    }
}


function mostrarReportes(reportes) {
    const contenedor = document.getElementById('report-list')
    const pendientes = reportes.filter((reporte) => reporte.status === 'pending')

    if (pendientes.length === 0) {
        return
    }

    contenedor.innerHTML = ''

    for (let reporte of pendientes.slice(0, 5)) {
        const fila = `<tr>
                      <td><b>${limpiar(reporte.target ? reporte.target.title : 'El contenido ya no existe')}</b></td>
                      <td><span class="type-pill">${reporte.targetType === 'post' ? 'Publicación' : 'Comentario'}</span></td>
                      <td>${limpiar(reporte.reason)}</td>
                      <td class="text-nowrap">${formatearFecha(reporte.createdAt)}</td>
                      <td class="text-end"><a class="summary-button" href="reportes.html">Revisar</a></td>
                    </tr>`
        contenedor.innerHTML += fila
    }
}


function mostrarUsuarios(usuarios) {
    const contenedor = document.getElementById('user-list')

    if (usuarios.length === 0) {
        return
    }

    contenedor.innerHTML = ''

    for (let usuario of usuarios.slice(0, 5)) {
        const nombre = usuario.status === 'active'
            ? `<a href="../autor.html?usuario=${encodeURIComponent(usuario.username)}"><b>${limpiar(usuario.name)}</b></a>`
            : `<b>${limpiar(usuario.name)}</b>`

        const fila = `<tr>
                      <td>
                        <div class="d-flex align-items-center gap-2">
                          ${crearAvatar(usuario, 'avatar-sm')}
                          <div class="user-cell">${nombre}<small>@${limpiar(usuario.username)}</small></div>
                        </div>
                      </td>
                      <td class="text-end text-nowrap">${formatearFecha(usuario.createdAt)}</td>
                    </tr>`
        contenedor.innerHTML += fila
    }
}


function mostrarPublicaciones(publicaciones) {
    const contenedor = document.getElementById('post-list')
    const publicadas = publicaciones.filter((publicacion) => publicacion.status === 'published')

    if (publicadas.length === 0) {
        return
    }

    contenedor.innerHTML = ''

    for (let publicacion of publicadas.slice(0, 5)) {
        const fila = `<tr>
                      <td><a href="../articulo.html?slug=${publicacion.slug}"><b>${limpiar(publicacion.title)}</b></a></td>
                      <td>${limpiar(publicacion.authorId.name)}</td>
                      <td class="text-end text-nowrap">${formatearFecha(publicacion.publishedAt)}</td>
                    </tr>`
        contenedor.innerHTML += fila
    }
}

obtenerResumen()
