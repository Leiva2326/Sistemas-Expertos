// ayudas de los formularios, se activan con atributos data-* en el html


function validarFormulario(event) {
    const form = event.target

    event.preventDefault()

    // guardar borrador no exige los campos obligatorios
    if (event.submitter && event.submitter.hasAttribute('formnovalidate')) {
        form.classList.remove('was-validated')
        return
    }

    form.classList.add('was-validated')

    const primerError = form.querySelector(':invalid')

    if (primerError) {
        primerError.focus()
    }
}


function compararContrasenas(input) {
    const otra = document.getElementById(input.dataset.match)

    if (input.value === otra.value) {
        input.setCustomValidity('')
    } else {
        input.setCustomValidity('Las contraseñas no coinciden.')
    }
}


function mostrarContrasena(boton) {
    const input = document.getElementById(boton.dataset.togglePassword)
    const mostrar = input.type === 'password'

    input.type = mostrar ? 'text' : 'password'
    boton.textContent = mostrar ? 'Ocultar' : 'Mostrar'
}


function crearSlug(texto) {
    return texto
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
}


function mostrarFotoElegida(input) {
    if (input.files.length === 0) {
        return
    }

    const url = URL.createObjectURL(input.files[0])

    for (let id of input.dataset.photo.split(' ')) {
        const vista = document.getElementById(id)

        vista.style.backgroundImage = `url('${url}')`
        vista.textContent = ''
    }
}


for (let form of document.querySelectorAll('.needs-validation')) {
    form.addEventListener('submit', validarFormulario)
}

for (let input of document.querySelectorAll('[data-match]')) {
    const otra = document.getElementById(input.dataset.match)

    input.addEventListener('input', () => compararContrasenas(input))
    otra.addEventListener('input', () => compararContrasenas(input))
}

for (let boton of document.querySelectorAll('[data-toggle-password]')) {
    boton.addEventListener('click', () => mostrarContrasena(boton))
}

for (let input of document.querySelectorAll('[data-preview]')) {
    const vista = document.getElementById(input.dataset.preview)

    input.addEventListener('input', () => {
        vista.textContent = input.value.trim() || vista.dataset.empty
    })
}

for (let input of document.querySelectorAll('[data-count]')) {
    const contador = document.getElementById(input.dataset.count)

    input.addEventListener('input', () => {
        contador.textContent = input.value.length
    })
}

for (let input of document.querySelectorAll('[data-slug]')) {
    const campo = document.getElementById(input.dataset.slug)

    input.addEventListener('input', () => {
        campo.value = crearSlug(input.value)
    })
}

for (let input of document.querySelectorAll('[data-photo]')) {
    input.addEventListener('change', () => mostrarFotoElegida(input))
}
