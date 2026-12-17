// Render (plan gratis) bloquea el envío por SMTP, por eso el correo se manda con la API de Brevo por HTTPS
const enviarCorreo = async (email, nombre, asunto, contenido) => {
    // el nombre lo escribe el usuario, así que se evita que meta etiquetas HTML en el correo
    const nombreSeguro = nombre.split('<').join('&lt;').split('>').join('&gt;');

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'api-key': process.env.BREVO_API_KEY
        },
        body: JSON.stringify({
            sender: { name: 'MJL', email: process.env.EMAIL_SENDER },
            to: [{ email: email, name: nombreSeguro }],
            subject: asunto,
            htmlContent: `
                <div style="font-family: Arial, sans-serif; color: #2b211c; max-width: 480px;">
                    <p>Hola, ${nombreSeguro}:</p>
                    ${contenido}
                </div>`
        })
    });

    if (!response.ok) {
        throw new Error(`Brevo respondió ${response.status}: ${await response.text()}`);
    }
};

// motivo: 'verificar' (al crear la cuenta) o 'recuperar' (para cambiar la contraseña)
const enviarCodigo = async (email, nombre, codigo, motivo, minutos) => {
    const para = motivo === 'verificar' ? 'verificar tu correo' : 'cambiar tu contraseña';

    await enviarCorreo(email, nombre, `${codigo} es tu código para ${para}`, `
        <p>Usa este código para ${para} en MJL:</p>
        <p style="font-size: 32px; font-weight: bold; letter-spacing: 6px;">${codigo}</p>
        <p>Vence en ${minutos} minutos. Si no lo pediste, puedes ignorar este correo.</p>`);
};

const enviarAvisoCuentaExistente = async (email, nombre) => {
    await enviarCorreo(email, nombre, 'Ya tienes una cuenta en MJL', `
        <p>Alguien intentó crear una cuenta en MJL con este correo, pero ya tienes una.</p>
        <p>Si fuiste tú, inicia sesión o usa "¿Olvidaste tu contraseña?" para crear una nueva. Si no, puedes ignorar este correo.</p>`);
};

module.exports = {
    enviarCodigo,
    enviarAvisoCuentaExistente
};
