async function obtenerInicio() {

    const URL_POSTS = '/api/posts?limite=100'
    const URL_BLOGS = '/api/blogs'

    mostrarCargando()

    try {
        const responsePosts = await fetch(URL_POSTS, {
            method: 'GET'
        })
        const responseBlogs = await fetch(URL_BLOGS, {
            method: 'GET'
        })

        const posts = await responsePosts.json()
        const blogs = await responseBlogs.json()
        ocultarCargando()

        if (posts.success === true && blogs.success === true) {
            mostrarRecientes(posts.data)
            mostrarAutores(blogs.data, posts.data)
        }

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function mostrarRecientes(publicaciones) {
    const contenedor = document.getElementById('recent-list')

    if (publicaciones.length === 0) {
        document.getElementById('recent-empty').hidden = false
        return
    }

    const primera = publicaciones[0]

    contenedor.hidden = false
    contenedor.innerHTML = `<article class="feature-card reveal">
                      <img class="cover" src="${limpiar(primera.coverUrl || PORTADA)}" alt="">
                      <span class="feature-card-badge">Reciente</span>
                      <div class="feature-card-body">
                        <span class="feature-card-category">${limpiar(primera.categoryId ? primera.categoryId.name : '')}</span>
                        <h3><a class="stretched-link text-reset text-decoration-none" href="articulo.html?slug=${primera.slug}">${limpiar(primera.title)}</a></h3>
                        <p>${limpiar(primera.excerpt)}</p>
                        <div class="feature-card-footer d-flex flex-wrap align-items-center gap-3">
                          <div class="feature-card-author d-flex align-items-center gap-2 me-auto">
                            ${crearAvatar(primera.authorId, '')}
                            <span><b>${limpiar(primera.authorId.name)}</b><small>@${limpiar(primera.authorId.username)}, ${formatearFecha(primera.publishedAt)}</small></span>
                          </div>
                          <span class="like-count"><i class="bi bi-heart"></i><span>${primera.likes}</span></span>
                          <a class="btn btn-light btn-sm" href="articulo.html?slug=${primera.slug}">Leer artículo</a>
                        </div>
                      </div>
                    </article>`

    for (let publicacion of publicaciones.slice(1, 5)) {
        const tarjeta = `<a class="post-card reveal" href="articulo.html?slug=${publicacion.slug}">
                      <div class="post-card-image"><img class="cover" src="${limpiar(publicacion.coverUrl || PORTADA)}" alt=""></div>
                      <div class="post-card-body d-flex flex-column flex-grow-1 gap-2">
                        <div class="post-card-top d-flex justify-content-between align-items-center small fw-bold">
                          <span>${limpiar(publicacion.categoryId ? publicacion.categoryId.name : '')}</span>
                          <span class="like-count"><i class="bi bi-heart"></i><span>${publicacion.likes}</span></span>
                        </div>
                        <h3>${limpiar(publicacion.title)}</h3>
                        <p class="post-card-excerpt">${limpiar(publicacion.excerpt)}</p>
                        <div class="post-card-meta d-flex align-items-center gap-2 mt-auto pt-2 text-muted small">${crearAvatar(publicacion.authorId, 'avatar-sm')}<span>${limpiar(publicacion.authorId.name)}, ${formatearFecha(publicacion.publishedAt)}</span></div>
                      </div>
                    </a>`
        contenedor.innerHTML += tarjeta
    }
}


function mostrarAutores(blogs, publicaciones) {
    const contenedor = document.getElementById('author-list')

    if (blogs.length === 0) {
        document.getElementById('authors-empty').hidden = false
        return
    }

    for (let blog of blogs) {
        blog.publicaciones = publicaciones.filter((publicacion) => publicacion.blogId._id === blog._id)
        blog.likes = 0

        for (let publicacion of blog.publicaciones) {
            blog.likes += publicacion.likes
        }
    }

    blogs.sort((a, b) => b.likes - a.likes)
    contenedor.hidden = false

    for (let blog of blogs.slice(0, 5)) {
        const fila = `<article class="author-row">
                      ${crearAvatar(blog.ownerId, 'avatar-lg')}
                      <div class="author-row-text">
                        <h3><a href="autor.html?usuario=${encodeURIComponent(blog.ownerId.username)}">${limpiar(blog.ownerId.name)}</a></h3>
                        <small>@${limpiar(blog.ownerId.username)}</small>
                        <p>${limpiar(blog.description)}</p>
                      </div>
                      <a class="btn btn-primary btn-sm" href="blog.html?slug=${blog.slug}" aria-label="Ver el blog ${limpiar(blog.name)}">Ver blog</a>
                    </article>`
        contenedor.innerHTML += fila
    }
}

obtenerInicio()
