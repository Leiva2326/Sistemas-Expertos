const rolGlobal = obtenerParametro('rol')
const estadoGlobal = obtenerParametro('estado')
let usuariosGlobal = []


async function obtenerUsuarios() {

    const URL = '/api/users/all'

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

        usuariosGlobal = data.data

        if (usuariosGlobal.length === 0) {
            document.getElementById('users-empty').hidden = false
            return
        }

        document.getElementById('users-section').hidden = false
        mostrarTotales()
        mostrarUsuarios()

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function mostrarTotales() {
    document.getElementById('count-all').textContent = usuariosGlobal.length
    document.getElementById('count-authors').textContent = usuariosGlobal.filter((usuario) => usuario.role === 'author').length
    document.getElementById('count-admins').textContent = usuariosGlobal.filter((usuario) => usuario.role === 'admin').length
    document.getElementById('count-inactive').textContent = usuariosGlobal.filter((usuario) => usuario.status === 'inactive').length

    if (estadoGlobal === 'inactivo') {
        marcarPestana('tab-inactivo')
    } else {
        marcarPestana(`tab-${rolGlobal || 'todos'}`)
    }
}


function filtrarUsuarios() {
    const orden = document.getElementById('order').value

    const usuarios = usuariosGlobal.filter((usuario) =>
        (rolGlobal !== 'autor' || usuario.role === 'author') &&
        (rolGlobal !== 'admin' || usuario.role === 'admin') &&
        (estadoGlobal !== 'inactivo' || usuario.status === 'inactive') &&
        buscarTexto([usuario.name, usuario.username, usuario.email])
    )

    if (orden === 'nombre') {
        usuarios.sort((a, b) => a.name.localeCompare(b.name))
    } else if (orden === 'antiguos') {
        usuarios.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    } else {
        usuarios.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }

    return usuarios
}


function mostrarUsuarios() {
    const contenedor = document.getElementById('users-table-body')
    const usuarios = filtrarUsuarios()

    contenedor.innerHTML = ''

    for (let usuario of usuarios) {
        const activo = usuario.status === 'active'

        const fila = `<tr>
                      <td>
                        <div class="d-flex align-items-center gap-2">
                          ${crearAvatar(usuario, 'avatar-sm')}
                          <div>${crearNombre(usuario)}<small>@${limpiar(usuario.username)}</small></div>
                        </div>
                      </td>
                      <td>${limpiar(usuario.email)}</td>
                      <td>${usuario.role === 'admin' ? 'Administrador' : 'Autor'}</td>
                      <td>${usuario.blog ? limpiar(usuario.blog.name) : '<span class="text-muted">Sin blog</span>'}</td>
                      <td><span class="status ${activo ? 'published' : 'archived'}">${activo ? 'Activo' : 'Desactivado'}</span></td>
                      <td class="text-nowrap">${formatearFecha(usuario.createdAt)}</td>
                      <td class="text-end text-nowrap">${crearAcciones(usuario)}</td>
                    </tr>`
        contenedor.innerHTML += fila
    }

    if (usuarios.length === 0) {
        contenedor.innerHTML = '<tr><td class="text-muted" colspan="7">No hay usuarios para mostrar</td></tr>'
    }

    mostrarConteo(usuarios.length, usuariosGlobal.length)
}


// el perfil público solo existe si la cuenta está activa
function crearNombre(usuario) {
    if (usuario.status === 'active') {
        return `<a class="text-reset text-decoration-none" href="../autor.html?usuario=${encodeURIComponent(usuario.username)}"><b>${limpiar(usuario.name)}</b></a>`
    }

    return `<b>${limpiar(usuario.name)}</b>`
}


function crearAcciones(usuario) {
    let opciones = ''

    // nadie puede cambiar su propia cuenta desde aquí
    if (usuario._id === usuarioGlobal._id) {
        return '<small class="text-muted">Tu cuenta</small>'
    }

    if (usuario.role === 'author') {
        opciones += `<li><button class="dropdown-item" type="button" onclick="cambiarRol('${usuario._id}', 'admin')">Hacer administrador</button></li>`
    } else {
        opciones += `<li><button class="dropdown-item" type="button" onclick="cambiarRol('${usuario._id}', 'author')">Quitar administrador</button></li>`
    }

    if (usuario.status === 'active') {
        opciones += `<li><button class="dropdown-item text-danger" type="button" onclick="cambiarEstado('${usuario._id}', 'inactive')">Desactivar cuenta</button></li>`
    } else {
        opciones += `<li><button class="dropdown-item" type="button" onclick="cambiarEstado('${usuario._id}', 'active')">Reactivar cuenta</button></li>`
    }

    return `<div class="dropdown d-inline-block">
                          <button class="btn btn-outline-secondary btn-sm" type="button" data-bs-toggle="dropdown" data-bs-popper-config='{"strategy":"fixed"}' aria-expanded="false">Más</button>
                          <ul class="dropdown-menu dropdown-menu-end">${opciones}</ul>
                        </div>`
}


function buscarUsuario(id) {
    return usuariosGlobal.find((usuario) => usuario._id === id)
}


function cambiarRol(id, role) {
    const usuario = buscarUsuario(id)
    const URL = `/api/users/${id}/role`

    const body = {
        "role": role
    }

    if (role === 'admin') {
        confirmar('Hacer administrador', `${usuario.name} podrá entrar a la administración y moderar todo el sitio.`, () => enviarCambio(URL, body, obtenerUsuarios))
    } else {
        confirmar('Quitar administrador', `${usuario.name} dejará de tener acceso a la administración.`, () => enviarCambio(URL, body, obtenerUsuarios))
    }
}


function cambiarEstado(id, status) {
    const usuario = buscarUsuario(id)
    const URL = `/api/users/${id}/status`

    const body = {
        "status": status
    }

    if (status === 'inactive') {
        confirmar('Desactivar cuenta', `${usuario.name} no podrá iniciar sesión, y su blog y sus publicaciones dejarán de verse. Puedes reactivar la cuenta cuando quieras.`, () => enviarCambio(URL, body, obtenerUsuarios))
    } else {
        enviarCambio(URL, body, obtenerUsuarios)
    }
}

obtenerUsuarios()
