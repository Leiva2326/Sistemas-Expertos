async function obtenerCategorias() {

    const URL = '/api/categories'
    const contenedor = document.getElementById('category')

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()

        for (let categoria of data.data) {
            contenedor.innerHTML += `<option value="${categoria.slug}">${limpiar(categoria.name)}</option>`
        }

        contenedor.value = obtenerParametro('categoria')

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


async function obtenerEtiquetas() {

    const URL = '/api/posts/tags'
    const contenedor = document.getElementById('tag')

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()

        for (let etiqueta of data.data) {
            contenedor.innerHTML += `<option value="${limpiar(etiqueta)}">#${limpiar(etiqueta)}</option>`
        }

        contenedor.value = obtenerParametro('etiqueta')

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function crearInsignia(publicacion, orden) {
    const dias = (new Date() - new Date(publicacion.publishedAt)) / (1000 * 60 * 60 * 24)

    if (orden === 'populares' && publicacion.likes > 0) {
        return '<span class="feature-card-badge popular">Popular</span>'
    } else if (dias <= 7) {
        return '<span class="feature-card-badge">Reciente</span>'
    }

    return ''
}


async function obtenerPublicaciones(pagina) {

    const q = document.getElementById('search').value.trim()
    const categoria = document.getElementById('category').value
    const etiqueta = document.getElementById('tag').value
    const fecha = document.getElementById('date').value
    const orden = document.getElementById('order').value
    const contenedor = document.getElementById('explore-list')

    const URL = `/api/posts?q=${encodeURIComponent(q)}&categoria=${categoria}&etiqueta=${encodeURIComponent(etiqueta)}&fecha=${fecha}&orden=${orden}&pagina=${pagina}`

    mostrarCargando()

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        ocultarCargando()
        const publicaciones = data.data

        if (data.success === false) {
            return
        }

        if (data.total === 0 && q === '' && categoria === '' && etiqueta === '' && fecha === '') {
            document.getElementById('explore-empty').hidden = false
            document.getElementById('explore-results').hidden = true
            return
        }

        document.getElementById('explore-results').hidden = false
        document.getElementById('total').textContent = data.total === 1 ? '1 resultado' : `${data.total} resultados`
        contenedor.innerHTML = ''

        for (let publicacion of publicaciones) {
            const tarjeta = `<div class="col-md-6 col-lg-4">
                      <article class="feature-card feature-card-sm reveal">
                        <img class="cover" src="${limpiar(publicacion.coverUrl || PORTADA)}" alt="">
                        ${crearInsignia(publicacion, orden)}
                        <div class="feature-card-body">
                          <span class="feature-card-category">${limpiar(publicacion.categoryId ? publicacion.categoryId.name : '')}</span>
                          <h3><a class="stretched-link text-reset text-decoration-none" href="articulo.html?slug=${publicacion.slug}">${limpiar(publicacion.title)}</a></h3>
                          <p>${limpiar(publicacion.excerpt)}</p>
                          <div class="feature-card-footer d-flex flex-wrap align-items-center gap-3">
                            <div class="feature-card-author d-flex align-items-center gap-2 me-auto">
                              ${crearAvatar(publicacion.authorId, '')}
                              <span><b>${limpiar(publicacion.authorId.name)}</b><small>${formatearFecha(publicacion.publishedAt)}</small></span>
                            </div>
                            <span class="like-count"><i class="bi bi-heart"></i><span>${publicacion.likes}</span></span>
                          </div>
                        </div>
                      </article>
                    </div>`
            contenedor.innerHTML += tarjeta
        }

        mostrarPaginas(data.pagina, data.paginas)

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function mostrarPaginas(pagina, paginas) {
    const contenedor = document.getElementById('explore-pagination')
    contenedor.innerHTML = ''

    if (paginas <= 1) {
        return
    }

    for (let i = 1; i <= paginas; i++) {
        contenedor.innerHTML += `<li class="page-item ${i === pagina ? 'active' : ''}">
                      <button class="page-link" type="button" onclick="cambiarPagina(${i})">${i}</button>
                    </li>`
    }
}


function cambiarPagina(pagina) {
    obtenerPublicaciones(pagina)
    window.scrollTo(0, 0)
}


function buscar(event) {
    event.preventDefault()
    obtenerPublicaciones(1)
}


async function cargarPagina() {
    document.getElementById('search').value = obtenerParametro('q')

    await obtenerCategorias()
    await obtenerEtiquetas()
    obtenerPublicaciones(1)
}

cargarPagina()
