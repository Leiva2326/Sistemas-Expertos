const usernameGlobal = obtenerParametro('usuario')


async function obtenerAutor() {

    const URL = `/api/users/profile/${encodeURIComponent(usernameGlobal)}`

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()
        const autor = data.data

        if (usernameGlobal === '' || data.success === false) {
            document.getElementById('author-empty').hidden = false
            return
        }

        document.title = `${autor.name} · MJL`
        document.getElementById('author-avatar').innerHTML = crearAvatar(autor, '')
        document.getElementById('author-name').textContent = autor.name
        document.getElementById('author-username').textContent = autor.username
        document.getElementById('author-bio').textContent = autor.bio || 'Todavía no escribe su biografía.'
        document.getElementById('author-post-count').textContent = autor.postCount
        document.getElementById('author-likes').textContent = autor.likes

        if (autor.blog) {
            document.getElementById('author-blog').href = `blog.html?slug=${autor.blog.slug}`
            document.getElementById('author-blog-cover').src = autor.blog.coverUrl || PORTADA
            document.getElementById('author-blog-name').textContent = autor.blog.name
        } else {
            document.getElementById('author-blog').classList.add('d-none')
        }

        document.getElementById('author-view').hidden = false

        obtenerPublicaciones()

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


async function obtenerPublicaciones() {

    const URL = `/api/posts?autor=${encodeURIComponent(usernameGlobal)}&limite=100`
    const contenedor = document.getElementById('author-post-list')

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()

        contenedor.innerHTML = ''

        for (let publicacion of data.data) {
            const fila = `<a class="author-post" href="articulo.html?slug=${publicacion.slug}">
                      <div>
                        <span class="author-post-category">${limpiar(publicacion.categoryId ? publicacion.categoryId.name : '')}</span>
                        <h3>${limpiar(publicacion.title)}</h3>
                        <p>${limpiar(publicacion.excerpt)}</p>
                        <small>${formatearFecha(publicacion.publishedAt)}, ${publicacion.likes} me gusta</small>
                      </div>
                      <img class="cover" src="${limpiar(publicacion.coverUrl || PORTADA)}" alt="">
                    </a>`
            contenedor.innerHTML += fila
        }

        document.getElementById('author-no-posts').hidden = data.total > 0

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}

obtenerAutor()
