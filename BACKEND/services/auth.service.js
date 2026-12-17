const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');

const User = require('../models/User');
const emailService = require('./email.service');

const clienteGoogle = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const MINUTOS_CODIGO = 15;
const INTENTOS_CODIGO = 5;
const INTENTOS_LOGIN = 10;
const MINUTOS_BLOQUEO = 15;

// intentos fallidos de inicio de sesión por correo; se reinician si el servidor se reinicia
const intentosLogin = {};

const registrarUsuario = async (datosUsuario) => {
    const existente = await User.findOne({ email: datosUsuario.email });

    // no se revela que el correo ya tiene cuenta: se le avisa al dueño por correo
    if (existente) {
        await emailService.enviarAvisoCuentaExistente(existente.email, existente.name);
        return null;
    }

    const passwordHash = await bcrypt.hash(datosUsuario.password, 10);

    const nuevoUsuario = await User.create({
        name: datosUsuario.name,
        username: datosUsuario.username,
        email: datosUsuario.email,
        passwordHash: passwordHash,
        emailVerified: false
    });

    await enviarCodigo(nuevoUsuario, 'verificar');

    return {
        _id: nuevoUsuario._id,
        name: nuevoUsuario.name,
        username: nuevoUsuario.username,
        email: nuevoUsuario.email,
        role: nuevoUsuario.role,
        createdAt: nuevoUsuario.createdAt
    };
};

const registrarFallo = (email) => {
    let intento = intentosLogin[email];

    // empieza de cero la primera vez o cuando ya pasó un bloqueo anterior
    if (!intento || (intento.bloqueadoHasta > 0 && intento.bloqueadoHasta < Date.now())) {
        intento = { fallos: 0, bloqueadoHasta: 0 };
    }

    intento.fallos++;

    if (intento.fallos >= INTENTOS_LOGIN) {
        intento.fallos = 0;
        intento.bloqueadoHasta = Date.now() + MINUTOS_BLOQUEO * 60 * 1000;
    }

    intentosLogin[email] = intento;
};

const iniciarSesion = async (email, password) => {
    const intento = intentosLogin[email];

    if (intento && intento.bloqueadoHasta > Date.now()) {
        return 'bloqueado';
    }

    const usuario = await User.findOne({ email: email });

    if (!usuario || !usuario.passwordHash) {
        registrarFallo(email);
        return null;
    }

    const passwordCorrecta = await bcrypt.compare(password, usuario.passwordHash);

    if (!passwordCorrecta) {
        registrarFallo(email);
        return null;
    }

    delete intentosLogin[email];

    // si aún no verificó el correo, se le manda un código nuevo
    if (usuario.emailVerified === false) {
        await solicitarCodigo(email, 'verificar');
        return 'sin-verificar';
    }

    return {
        _id: usuario._id,
        name: usuario.name,
        username: usuario.username,
        email: usuario.email,
        role: usuario.role,
        status: usuario.status
    };
};

// Usa la parte del correo antes de la @ (solo letras, números, punto y guion bajo); si ya existe, le agrega un número
const generarUsername = async (email) => {
    const permitidos = 'abcdefghijklmnopqrstuvwxyz0123456789._';
    let base = '';

    for (let caracter of email.split('@')[0]) {
        if (permitidos.includes(caracter)) {
            base += caracter;
        }
    }

    base = base.slice(0, 25);
    let username = base;
    let numero = 1;

    while (username.length < 3 || await User.findOne({ username: username })) {
        numero++;
        username = base + numero;
    }

    return username;
};

const iniciarSesionConGoogle = async (credential) => {
    let datosGoogle;

    try {
        const ticket = await clienteGoogle.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });
        datosGoogle = ticket.getPayload();
    } catch (error) {
        return null;
    }

    if (!datosGoogle.email_verified) {
        return null;
    }

    const email = datosGoogle.email.toLowerCase();

    let usuario = await User.findOne({ googleId: datosGoogle.sub });

    // si ya tenía cuenta con ese correo, se le vincula Google
    if (!usuario) {
        usuario = await User.findOne({ email: email });

        if (usuario) {
            // si nunca verificó el correo, la contraseña pudo ponerla otra persona: se borra
            if (usuario.emailVerified === false) {
                usuario.passwordHash = undefined;
            }

            usuario.googleId = datosGoogle.sub;
            usuario.emailVerified = true;

            if (!usuario.avatarUrl) {
                usuario.avatarUrl = datosGoogle.picture;
            }

            await usuario.save();
        }
    }

    if (!usuario) {
        usuario = await User.create({
            name: datosGoogle.name,
            username: await generarUsername(email),
            email: email,
            googleId: datosGoogle.sub,
            emailVerified: true,
            avatarUrl: datosGoogle.picture
        });
    }

    return {
        _id: usuario._id,
        name: usuario.name,
        username: usuario.username,
        email: usuario.email,
        role: usuario.role,
        status: usuario.status
    };
};

// genera el código de 6 números, lo guarda cifrado y lo envía; motivo: 'verificar' o 'recuperar'
const enviarCodigo = async (usuario, motivo) => {
    const codigo = crypto.randomInt(100000, 1000000).toString();

    usuario.codeHash = await bcrypt.hash(codigo, 10);
    usuario.codeExpires = new Date(Date.now() + MINUTOS_CODIGO * 60 * 1000);
    usuario.codeAttempts = 0;
    await usuario.save();

    await emailService.enviarCodigo(usuario.email, usuario.name, codigo, motivo, MINUTOS_CODIGO);
};

const borrarCodigo = (usuario) => {
    usuario.codeHash = undefined;
    usuario.codeExpires = undefined;
    usuario.codeAttempts = 0;
};

const solicitarCodigo = async (email, motivo) => {
    const usuario = await User.findOne({ email: email }).select('+codeExpires');

    // si el correo no existe no se avisa, para no revelar quién tiene cuenta
    if (!usuario || usuario.status === 'inactive') {
        return 'ok';
    }

    if (motivo === 'verificar' && usuario.emailVerified !== false) {
        return 'ok';
    }

    // un código por minuto como máximo
    if (usuario.codeExpires) {
        const enviadoEl = usuario.codeExpires.getTime() - MINUTOS_CODIGO * 60 * 1000;

        if (Date.now() - enviadoEl < 60 * 1000) {
            return 'espera';
        }
    }

    await enviarCodigo(usuario, motivo);

    return 'ok';
};

// revisa el código y, si es correcto, lo borra; devuelve 'ok', 'invalido', 'vencido' o 'intentos'
const comprobarCodigo = async (usuario, codigo) => {
    if (!usuario || !usuario.codeHash) {
        return 'invalido';
    }

    if (usuario.codeExpires < new Date()) {
        borrarCodigo(usuario);
        await usuario.save();
        return 'vencido';
    }

    if (usuario.codeAttempts >= INTENTOS_CODIGO) {
        return 'intentos';
    }

    const codigoCorrecto = await bcrypt.compare(codigo, usuario.codeHash);

    if (!codigoCorrecto) {
        usuario.codeAttempts++;
        await usuario.save();
        return 'invalido';
    }

    borrarCodigo(usuario);

    return 'ok';
};

const buscarConCodigo = async (email) => {
    return await User.findOne({ email: email }).select('+codeHash +codeExpires +codeAttempts');
};

const verificarCorreo = async (email, codigo) => {
    const usuario = await buscarConCodigo(email);
    const resultado = await comprobarCodigo(usuario, codigo);

    if (resultado === 'ok') {
        usuario.emailVerified = true;
        await usuario.save();
    }

    return resultado;
};

const restablecerPassword = async (email, codigo, password) => {
    const usuario = await buscarConCodigo(email);
    const resultado = await comprobarCodigo(usuario, codigo);

    if (resultado === 'ok') {
        // recibir el código también demuestra que el correo es suyo
        usuario.passwordHash = await bcrypt.hash(password, 10);
        usuario.emailVerified = true;
        await usuario.save();
        delete intentosLogin[email];
    }

    return resultado;
};

const cambiarPassword = async (id, passwordActual, passwordNueva) => {
    const usuario = await User.findOne({ _id: id });

    // quien entró con Google y aún no tiene contraseña puede crearla sin la actual
    if (usuario.passwordHash) {
        const passwordCorrecta = await bcrypt.compare(passwordActual, usuario.passwordHash);

        if (!passwordCorrecta) {
            return false;
        }
    }

    usuario.passwordHash = await bcrypt.hash(passwordNueva, 10);
    await usuario.save();

    return true;
};

const obtenerUsuarioPorId = async (id) => {
    const usuario = await User.findOne({ _id: id }).select('-passwordHash');

    return usuario;
};

module.exports = {
    registrarUsuario,
    iniciarSesion,
    iniciarSesionConGoogle,
    solicitarCodigo,
    verificarCorreo,
    restablecerPassword,
    cambiarPassword,
    obtenerUsuarioPorId
};
