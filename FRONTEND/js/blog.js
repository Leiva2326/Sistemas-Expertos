const slugGlobal = obtenerParametro('slug')


async function obtenerBlog() {

    const URL = `/api/blogs/${encodeURIComponent(slugGlobal)}`

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()
        const blog = data.data

        if (slugGlobal === '' || data.success === false) {
            document.getElementById('blog-empty').hidden = false
            return
        }

        const perfil = `autor.html?usuario=${encodeURIComponent(blog.ownerId.username)}`

        document.title = `${blog.name} · MJL`
        document.getElementById('blog-cover').src = blog.coverUrl || PORTADA
        document.getElementById('blog-avatar').innerHTML = crearAvatar(blog.ownerId, '')
        document.getElementById('blog-profile-link').href = perfil
        document.getElementById('blog-name').textContent = blog.name
        document.getElementById('blog-description').textContent = blog.description
        document.getElementById('blog-author').textContent = blog.ownerId.name
        document.getElementById('blog-author').href = perfil
        document.getElementById('blog-view').hidden = false

        obtenerPublicaciones('recientes')

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


async function obtenerPublicaciones(orden) {

    const URL = `/api/posts?blog=${encodeURIComponent(slugGlobal)}&orden=${orden}&limite=100`
    const contenedor = document.getElementById('blog-post-list')

    document.getElementById('tab-recent').classList.toggle('active', orden === 'recientes')
    document.getElementById('tab-popular').classList.toggle('active', orden === 'populares')

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()
        const publicaciones = data.data

        let likes = 0
        let comentarios = 0
        const categorias = []

        contenedor.innerHTML = ''

        for (let publicacion of publicaciones) {
            const categoria = publicacion.categoryId ? publicacion.categoryId.name : ''
            const enlace = `articulo.html?slug=${publicacion.slug}`

            likes += publicacion.likes
            comentarios += publicacion.commentCount

            if (categoria !== '' && !categorias.includes(categoria)) {
                categorias.push(categoria)
            }

            const fila = `<article class="blog-post">
                      <a class="blog-post-text" href="${enlace}">
                        <div class="blog-post-meta d-flex gap-2 small"><span>${limpiar(categoria)}</span><span>${formatearFecha(publicacion.publishedAt)}</span></div>
                        <h2>${limpiar(publicacion.title)}</h2>
                        <p>${limpiar(publicacion.excerpt)}</p>
                      </a>
                      <a class="blog-post-image" href="${enlace}" tabindex="-1" aria-hidden="true"><img class="cover" src="${limpiar(publicacion.coverUrl || PORTADA)}" alt=""></a>
                      <div class="blog-post-footer d-flex align-items-center gap-3 mt-3 text-muted small">
                        <span class="like-count"><i class="bi bi-heart"></i><span>${publicacion.likes}</span></span>
                        <span>${publicacion.commentCount} ${publicacion.commentCount === 1 ? 'comentario' : 'comentarios'}</span>
                        <span>${limpiar(publicacion.tags.map((etiqueta) => '#' + etiqueta).join(' '))}</span>
                      </div>
                    </article>`
            contenedor.innerHTML += fila
        }

        document.getElementById('blog-categories').textContent = categorias.join(', ')
        document.getElementById('blog-post-count').textContent = data.total
        document.getElementById('blog-likes').textContent = likes
        document.getElementById('blog-comment-count').textContent = comentarios
        document.getElementById('blog-no-posts').hidden = data.total > 0

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function cambiarOrden(event, orden) {
    event.preventDefault()
    obtenerPublicaciones(orden)
}

obtenerBlog()
