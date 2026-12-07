const ordenGlobal = obtenerParametro('orden') || 'recientes'
let publicacionesGlobal = []
let sugeridasGlobal = []
let mostradasGlobal = 6
let meGustaGlobal = {}


async function obtenerSugerencias() {

    const URL_POSTS = '/api/posts?limite=100'
    const URL_MIAS = '/api/posts/me'
    const URL_BLOGS = '/api/blogs'

    await sesionCargada

    // sugerencias es solo para quien inició sesión
    if (!usuarioGlobal) {
        window.location.href = 'index.html'
        return
    }

    mostrarCargando()

    try {
        const responsePosts = await fetch(URL_POSTS, {
            method: 'GET'
        })
        const responseMias = await fetch(URL_MIAS, {
            method: 'GET'
        })
        const responseBlogs = await fetch(URL_BLOGS, {
            method: 'GET'
        })

        const posts = await responsePosts.json()
        const mias = await responseMias.json()
        const blogs = await responseBlogs.json()
        ocultarCargando()

        if (posts.success === false || blogs.success === false) {
            return
        }

        publicacionesGlobal = posts.data
        filtrarSugerencias(mias.success === true ? mias.data : [])
        mostrarFeed()
        mostrarBlogs(blogs.data)

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


// las propias no se sugieren; "en tus temas" usa las categorías en las que escribe
function filtrarSugerencias(mias) {
    const temas = []

    for (let publicacion of mias) {
        if (publicacion.categoryId && !temas.includes(publicacion.categoryId._id)) {
            temas.push(publicacion.categoryId._id)
        }
    }

    document.getElementById('tab-temas').hidden = temas.length === 0
    document.getElementById(`tab-${ordenGlobal}`).classList.add('active')

    sugeridasGlobal = publicacionesGlobal.filter((publicacion) => publicacion.authorId._id !== usuarioGlobal._id)

    if (ordenGlobal === 'temas') {
        sugeridasGlobal = sugeridasGlobal.filter((publicacion) => publicacion.categoryId && temas.includes(publicacion.categoryId._id))
    }

    if (ordenGlobal === 'populares') {
        sugeridasGlobal.sort((a, b) => b.likes - a.likes)
    }
}


function mostrarFeed() {
    const contenedor = document.getElementById('feed-list')
    const final = document.getElementById('feed-end')
    const publicaciones = sugeridasGlobal.slice(0, mostradasGlobal)

    contenedor.innerHTML = ''

    for (let publicacion of publicaciones) {
        contenedor.innerHTML += crearPublicacion(publicacion)
    }

    document.getElementById('more-button').hidden = sugeridasGlobal.length <= mostradasGlobal
    final.hidden = sugeridasGlobal.length > mostradasGlobal

    if (sugeridasGlobal.length === 0 && ordenGlobal === 'temas') {
        final.textContent = 'Todavía nadie más ha publicado en los temas sobre los que escribes.'
    } else if (sugeridasGlobal.length === 0) {
        final.textContent = 'Todavía no hay publicaciones de otros autores.'
    } else {
        final.innerHTML = 'Eso es todo por ahora. Busca más en <a href="explorar.html">Explorar</a>.'
    }

    obtenerMeGusta(publicaciones)
}


function crearPublicacion(publicacion) {
    const autor = publicacion.authorId
    const blog = publicacion.blogId
    const categoria = publicacion.categoryId
    const enlace = `articulo.html?slug=${publicacion.slug}`
    let comentarios = ''

    if (publicacion.commentCount === 1) {
        comentarios = `<a class="feed-post-comments" href="${enlace}#comentarios">Ver el comentario</a>`
    } else if (publicacion.commentCount > 1) {
        comentarios = `<a class="feed-post-comments" href="${enlace}#comentarios">Ver los ${publicacion.commentCount} comentarios</a>`
    }

    return `<article class="feed-post">
                      <header class="feed-post-header">
                        ${crearAvatar(autor, '')}
                        <div>
                          <a href="blog.html?slug=${blog.slug}">${limpiar(blog.name)}</a><span class="text-muted"> · ${formatearFecha(publicacion.publishedAt)}</span>
                          <small>${limpiar(autor.name)}</small>
                        </div>
                        ${categoria ? `<a class="feed-post-category" href="explorar.html?categoria=${categoria.slug}">${limpiar(categoria.name)}</a>` : ''}
                      </header>
                      <a class="feed-post-image" href="${enlace}" aria-label="${limpiar(publicacion.title)}">
                        <img class="cover" src="${limpiar(publicacion.coverUrl || PORTADA)}" alt="" loading="lazy">
                      </a>
                      <div class="feed-post-actions">
                        <input class="btn-check" id="like-${publicacion._id}" type="checkbox" onchange="cambiarMeGusta('${publicacion._id}')" autocomplete="off" ${meGustaGlobal[publicacion._id] ? 'checked' : ''}>
                        <label class="like-button" for="like-${publicacion._id}" title="Me gusta"><i class="bi bi-heart"></i><i class="bi bi-heart-fill"></i><span class="visually-hidden">Me gusta</span></label>
                        <a class="like-button" href="${enlace}#comentarios" title="Comentarios"><i class="bi bi-chat"></i><span class="visually-hidden">Comentarios</span></a>
                      </div>
                      <div class="feed-post-text">
                        <b class="feed-post-likes"><span id="likes-${publicacion._id}">${publicacion.likes}</span> Me gusta</b>
                        <a class="feed-post-title" href="${enlace}"><b>${limpiar(publicacion.title)}</b> <span>${limpiar(publicacion.excerpt)}</span></a>
                        ${comentarios}
                      </div>
                    </article>`
}


function mostrarMas() {
    mostradasGlobal += 6
    mostrarFeed()
}


// marca el corazón de las publicaciones que ya le gustan al usuario
async function obtenerMeGusta(publicaciones) {

    for (let publicacion of publicaciones) {
        if (meGustaGlobal[publicacion._id] !== undefined) {
            continue
        }

        const URL = `/api/reactions/post/${publicacion._id}`

        try {
            const response = await fetch(URL, {
                method: 'GET'
            })

            const data = await response.json()

            if (data.success === true) {
                meGustaGlobal[publicacion._id] = data.data.liked
                document.getElementById(`like-${publicacion._id}`).checked = data.data.liked
            }

        } catch (error) {
            console.error(error)
        }
    }

}


async function cambiarMeGusta(id) {

    const URL = `/api/reactions/post/${id}`

    try {
        const response = await fetch(URL, {
            method: 'POST'
        })

        const data = await response.json()

        if (data.success === true) {
            const publicacion = publicacionesGlobal.find((publicacion) => publicacion._id === id)

            publicacion.likes = data.data.likes
            meGustaGlobal[id] = data.data.liked
            document.getElementById(`likes-${id}`).textContent = data.data.likes
            document.getElementById(`like-${id}`).checked = data.data.liked
        }

    } catch (error) {
        console.error(error)
    }

}


function mostrarBlogs(blogs) {
    const contenedor = document.getElementById('suggested-blogs')
    let sugeridos = blogs.filter((blog) => blog.ownerId._id !== usuarioGlobal._id)

    for (let blog of sugeridos) {
        blog.total = publicacionesGlobal.filter((publicacion) => publicacion.blogId._id === blog._id).length
    }

    sugeridos = sugeridos.filter((blog) => blog.total > 0)
    sugeridos.sort((a, b) => b.total - a.total)
    contenedor.innerHTML = ''

    for (let blog of sugeridos.slice(0, 4)) {
        const fila = `<div class="blog-item">
                      <img class="cover" src="${limpiar(blog.coverUrl || PORTADA)}" alt="" loading="lazy">
                      <div>
                        <a href="blog.html?slug=${blog.slug}">${limpiar(blog.name)}</a>
                        <small>${limpiar(blog.ownerId.name)}, ${blog.total === 1 ? '1 publicación' : `${blog.total} publicaciones`}</small>
                        <p>${limpiar(blog.description)}</p>
                      </div>
                    </div>`
        contenedor.innerHTML += fila
    }

    if (sugeridos.length === 0) {
        contenedor.innerHTML = '<p class="text-muted small">Todavía no hay otros blogs para sugerirte.</p>'
    }
}

obtenerSugerencias()
