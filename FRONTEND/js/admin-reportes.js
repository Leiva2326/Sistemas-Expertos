const estadoGlobal = obtenerParametro('estado')
let reportesGlobal = []


async function obtenerReportes() {

    const URL = '/api/reports/all'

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

        reportesGlobal = data.data
        mostrarTotales()
        mostrarReportes()

    } catch (error) {
        console.error(error)
        mostrarErrorConexion()
    }

}


function contarPorEstado(status) {
    return reportesGlobal.filter((reporte) => reporte.status === status).length
}


function mostrarTotales() {
    document.getElementById('count-pending').textContent = contarPorEstado('pending')
    document.getElementById('count-resolved').textContent = contarPorEstado('resolved')
    document.getElementById('count-dismissed').textContent = contarPorEstado('dismissed')

    marcarPestana(`tab-${estadoGlobal || 'pendiente'}`)
}


function mostrarReportes() {
    const estados = { resuelto: 'resolved', descartado: 'dismissed' }
    const status = estados[estadoGlobal] || 'pending'
    const contenedor = document.getElementById('reports-table-body')
    const reportes = reportesGlobal.filter((reporte) => reporte.status === status)
    const vacios = { pending: 'No hay reportes pendientes', resolved: 'No hay reportes resueltos', dismissed: 'No hay reportes descartados' }

    if (reportes.length === 0) {
        document.getElementById('reports-empty-title').textContent = vacios[status]
        document.getElementById('reports-empty').hidden = false
        document.getElementById('reports-section').hidden = true
        return
    }

    document.getElementById('reports-empty').hidden = true
    document.getElementById('reports-section').hidden = false
    contenedor.innerHTML = ''

    for (let reporte of reportes) {
        const contenido = reporte.target
        const tipo = reporte.targetType === 'post' ? 'Publicación' : 'Comentario'

        const fila = `<tr>
                      <td>${contenido ? `<b class="d-block">${limpiar(contenido.title)}</b><small class="text-muted">De ${limpiar(contenido.authorName)}</small>` : '<span class="text-muted">El contenido ya no existe</span>'}</td>
                      <td>${tipo}</td>
                      <td>${limpiar(reporte.reason)}</td>
                      <td>${limpiar(reporte.reportedBy ? reporte.reportedBy.name : 'Usuario eliminado')}</td>
                      <td class="text-nowrap">${formatearFecha(reporte.createdAt)}</td>
                      <td class="text-end text-nowrap">${crearAcciones(reporte)}</td>
                    </tr>`
        contenedor.innerHTML += fila
    }
}


function crearAcciones(reporte) {
    const contenido = reporte.target
    let acciones = ''

    if (!contenido) {
        return reporte.status === 'pending' ? `<button class="btn btn-outline-secondary btn-sm" type="button" onclick="descartar('${reporte._id}')">Descartar</button>` : ''
    }

    const visible = contenido.status === 'published' || contenido.status === 'visible'

    if (visible) {
        const enlace = reporte.targetType === 'post' ? `../articulo.html?slug=${contenido.slug}` : `../articulo.html?slug=${contenido.slug}#comentarios`
        acciones += `<a class="btn btn-outline-secondary btn-sm" href="${enlace}">Ver</a> `
    }

    if (reporte.status === 'pending') {
        acciones += `<button class="btn btn-outline-secondary btn-sm" type="button" onclick="resolver('${reporte._id}')">Ocultar contenido</button> `
        acciones += `<button class="btn btn-outline-secondary btn-sm" type="button" onclick="descartar('${reporte._id}')">Descartar</button>`
    }

    return acciones
}


function resolver(id) {
    const reporte = reportesGlobal.find((reporte) => reporte._id === id)
    const tipo = reporte.targetType === 'post' ? 'La publicación' : 'El comentario'
    const URL = `/api/reports/${id}/status`

    const body = {
        "status": "resolved"
    }

    confirmar('Ocultar contenido', `${tipo} dejará de verse en el sitio y todos sus reportes pendientes quedarán resueltos.`, () => enviarCambio(URL, body, obtenerReportes))
}


function descartar(id) {
    const URL = `/api/reports/${id}/status`

    const body = {
        "status": "dismissed"
    }

    enviarCambio(URL, body, obtenerReportes)
}

obtenerReportes()
