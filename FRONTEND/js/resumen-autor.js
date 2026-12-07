async function obtenerResumen() {

    const URL_RESUMEN = '/api/summary/me'
    const URL_POSTS = '/api/posts/me'
    const URL_COMENTARIOS = '/api/comments/me'

    await sesionCargada

    if (!usuarioGlobal) {
        return
    }

    mostrarCargando()

    try {
        const responseResumen = await fetch(URL_RESUMEN, {
            method: 'GET'
        })
        const responsePosts = await fetch(URL_POSTS, {
            method: 'GET'
        })
        const responseComentarios = await fetch(URL_COMENTARIOS, {
            method: 'GET'
        })

        const resumen = await responseResumen.json()
        const posts = await responsePosts.json()
        const comentarios = await responseComentarios.json()
        ocultarCargando()

        if (resumen.success === true) {
            mostrarTotales(resumen.data)
        }

        if (posts.success === true) {
            mostrarRecientes(posts.data)
            mostrarBorradores(posts.data)
        }

        if (comentarios.success === true) {
            mostrarComentarios(comentarios.data)
        }

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function mostrarTotales(resumen) {
    const intro = document.getElementById('summary-intro')

    if (resumen.blog) {
        intro.textContent = resumen.blog.name
        document.getElementById('summary-empty').hidden = true
        document.getElementById('new-post-button').classList.remove('disabled')
        document.getElementById('new-post-button').removeAttribute('aria-disabled')
        document.getElementById('new-post-button').removeAttribute('tabindex')

        if (resumen.blog.status === 'inactive') {
            intro.textContent = `${resumen.blog.name}. El administrador lo desactivó, por ahora nadie más puede verlo`
        }
    }

    document.getElementById('count-published').textContent = resumen.published
    document.getElementById('archived-text').textContent = resumen.archived === 1 ? '1 archivada' : `${resumen.archived} archivadas`
    document.getElementById('count-draft').textContent = resumen.drafts
    document.getElementById('count-comments').textContent = resumen.comments
    document.getElementById('new-comments-text').textContent = resumen.newComments === 1 ? '1 nuevo esta semana' : `${resumen.newComments} nuevos esta semana`

    // los comentarios nuevos se resaltan porque esperan respuesta
    if (resumen.newComments > 0) {
        document.getElementById('metric-comments').classList.add('urgent')
    }
    document.getElementById('count-likes').textContent = resumen.likes
    document.getElementById('liked-text').textContent = resumen.likedPosts === 1 ? 'En 1 publicación' : `En ${resumen.likedPosts} publicaciones`
}


function mostrarRecientes(publicaciones) {
    const contenedor = document.getElementById('recent-posts-body')
    const estados = { published: 'Publicada', draft: 'Borrador', archived: 'Archivada', hidden: 'Oculta' }

    if (publicaciones.length === 0) {
        return
    }

    contenedor.innerHTML = ''

    for (let publicacion of publicaciones.slice(0, 5)) {
        const fila = `<tr>
                      <td><b>${limpiar(publicacion.title)}</b></td>
                      <td><span class="type-pill">${limpiar(publicacion.categoryId ? publicacion.categoryId.name : 'Sin categoría')}</span></td>
                      <td><span class="status ${publicacion.status}">${estados[publicacion.status]}</span></td>
                      <td class="text-nowrap">${formatearFecha(publicacion.updatedAt)}</td>
                      <td>${publicacion.likes}</td>
                      <td class="text-end">${publicacion.status === 'hidden' ? '' : `<a class="summary-button" href="editor.html?id=${publicacion._id}">Editar</a>`}</td>
                    </tr>`
        contenedor.innerHTML += fila
    }
}


function mostrarBorradores(publicaciones) {
    const contenedor = document.getElementById('draft-list')
    const borradores = publicaciones.filter((publicacion) => publicacion.status === 'draft')

    if (borradores.length === 0) {
        return
    }

    contenedor.innerHTML = ''

    for (let borrador of borradores.slice(0, 5)) {
        const fila = `<tr>
                      <td><b>${limpiar(borrador.title)}</b></td>
                      <td class="text-nowrap">${formatearFecha(borrador.updatedAt)}</td>
                      <td>${(borrador.content || '').length}</td>
                      <td class="text-end"><a class="summary-button" href="editor.html?id=${borrador._id}">Continuar</a></td>
                    </tr>`
        contenedor.innerHTML += fila
    }
}


function mostrarComentarios(comentarios) {
    const contenedor = document.getElementById('comment-list')

    // los comentarios propios no hace falta mostrarlos aquí
    const ajenos = comentarios.filter((comentario) =>
        comentario.authorId._id !== usuarioGlobal._id && comentario.status === 'visible'
    )

    if (ajenos.length === 0) {
        return
    }

    contenedor.innerHTML = ''

    for (let comentario of ajenos.slice(0, 5)) {
        const publicacion = comentario.postId
        const enlace = publicacion.status === 'published' ? `../articulo.html?slug=${publicacion.slug}#comentarios` : 'comentarios.html'

        const fila = `<tr>
                      <td>
                        <div class="d-flex align-items-start gap-2">
                          ${crearAvatar(comentario.authorId, 'avatar-sm')}
                          <div class="user-cell">
                            <b>${limpiar(comentario.authorId.name)}</b><small>@${limpiar(comentario.authorId.username)}, ${formatearFecha(comentario.createdAt)}</small>
                            <span class="d-block mt-1">${limpiar(comentario.body)}</span>
                            <small>En ${limpiar(publicacion.title)}</small>
                          </div>
                        </div>
                      </td>
                      <td class="text-end"><a class="summary-button" href="${enlace}">Responder</a></td>
                    </tr>`
        contenedor.innerHTML += fila
    }
}

obtenerResumen()
