let categoriasGlobal = []
let idGlobal = null


async function obtenerCategorias() {

    const URL = '/api/categories/all'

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

        categoriasGlobal = data.data

        document.getElementById('categories-empty').hidden = categoriasGlobal.length > 0
        document.getElementById('categories-section').hidden = categoriasGlobal.length === 0
        mostrarCategorias()

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function mostrarCategorias() {
    const contenedor = document.getElementById('categories-table-body')

    contenedor.innerHTML = ''

    for (let categoria of categoriasGlobal) {
        const activa = categoria.status === 'active'

        const fila = `<tr>
                      <td><b>${limpiar(categoria.name)}</b><small>${limpiar(categoria.description || 'Sin descripción')}</small></td>
                      <td>${categoria.postCount}</td>
                      <td><span class="status ${activa ? 'published' : 'archived'}">${activa ? 'Activa' : 'Desactivada'}</span></td>
                      <td class="text-end text-nowrap">
                        <button class="btn btn-outline-secondary btn-sm" type="button" onclick="editarCategoria('${categoria._id}')">Editar</button>
                        <button class="btn btn-outline-secondary btn-sm" type="button" onclick="cambiarEstado('${categoria._id}', '${activa ? 'inactive' : 'active'}')">${activa ? 'Desactivar' : 'Reactivar'}</button>
                      </td>
                    </tr>`
        contenedor.innerHTML += fila
    }
}


function editarCategoria(id) {
    const categoria = categoriasGlobal.find((categoria) => categoria._id === id)

    idGlobal = id
    document.getElementById('category-form-title').textContent = 'Editar categoría'
    document.getElementById('category-name').value = categoria.name
    document.getElementById('category-description').value = categoria.description || ''
    document.getElementById('form-message').textContent = ''

    actualizarFormulario('category-form')
    document.getElementById('category-name').focus()
}


function limpiarFormulario() {
    idGlobal = null
    document.getElementById('category-form-title').textContent = 'Nueva categoría'
    document.getElementById('category-form').classList.remove('was-validated')

    // el reset borra los campos después de este evento
    setTimeout(() => actualizarFormulario('category-form'))
}


async function guardarCategoria(event) {

    event.preventDefault()

    const URL = idGlobal ? `/api/categories/${idGlobal}` : '/api/categories'
    const name = document.getElementById('category-name').value
    const description = document.getElementById('category-description').value

    document.getElementById('form-message').textContent = ''

    if (event.target.checkValidity() === false) {
        return
    }

    const body = {
        "name": name,
        "description": description
    }

    try {
        const response = await fetch(URL, {
            method: idGlobal ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()

        if (data.success === true) {
            event.target.reset()
            obtenerCategorias()
        }

        mostrarMensaje(data)

    } catch (error) {
        console.error(error)
        mostrarMensaje({ success: false, message: 'No se pudo conectar con el servidor' })
    }

}


function cambiarEstado(id, status) {
    const categoria = categoriasGlobal.find((categoria) => categoria._id === id)
    const URL = `/api/categories/${id}/status`

    const body = {
        "status": status
    }

    if (status === 'inactive') {
        confirmar('Desactivar categoría', `Los autores ya no podrán elegir ${categoria.name} para sus publicaciones. Puedes reactivarla cuando quieras.`, () => enviarCambio(URL, body, obtenerCategorias))
    } else {
        enviarCambio(URL, body, obtenerCategorias)
    }
}

obtenerCategorias()
