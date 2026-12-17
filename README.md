# MJL – Plataforma de Blogs Multiusuario
URL de la plataforma desplegada: https://mjl.onrender.com/index.html 
En dado caso de que no se muestre, esperar unos segundos a que cargue debido a la recarga de RENDER.


MJL es un CMS de blogs multiusuario: cada autor crea su propio blog, publica artículos (borradores, publicados, archivados), recibe comentarios y reacciones, y un administrador modera usuarios, blogs, publicaciones, categorías, comentarios y reportes.

## Tecnologías

| Capa | Tecnología |
|------|------------|
| Backend | Node.js, Express 5, express-session |
| Base de datos | MongoDB + Mongoose |
| Autenticación | Sesiones con cookie + contraseñas cifradas con bcrypt |
| Imágenes | Multer (en memoria) + Cloudinary |
| Frontend | HTML, CSS, JavaScript y Bootstrap 5 (servido por el mismo backend) |

## Requisitos previos

- [Node.js](https://nodejs.org/) **20 LTS o superior** (incluye npm)
- [MongoDB](https://www.mongodb.com/try/download/community) local **o** un clúster en [MongoDB Atlas](https://www.mongodb.com/atlas)
- [mongosh](https://www.mongodb.com/try/download/shell) o MongoDB Compass (para cargar los datos de prueba)
- Una cuenta gratuita de [Cloudinary](https://cloudinary.com/) (para subir imágenes)
- [Git para Windows](https://git-scm.com/download/win)

## Instalación (Windows)

Los comandos son para **PowerShell**.

1. **Clonar el repositorio** (rama `main`):

   ```powershell
   git clone -b main https://github.com/Leiva2326/Sistemas-Expertos.git
   cd Sistemas-Expertos
   ```

2. **Instalar las dependencias del backend:**

   ```powershell
   cd BACKEND
   npm install
   ```

3. **Crear el archivo `.env`** a partir de la plantilla y completar sus valores (`PORT`, `MONGO_URI`, `SESSION_SECRET`, las credenciales de Cloudinary, `GOOGLE_CLIENT_ID` para iniciar sesión con Google, y `BREVO_API_KEY` con `EMAIL_SENDER` para enviar los códigos de recuperación de contraseña):

   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```


   
