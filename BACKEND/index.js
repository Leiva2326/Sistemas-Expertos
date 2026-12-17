require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');
const conectarDB = require('./config/database');

const app = express();

app.use(express.json());

// Render recibe las peticiones por un proxy con HTTPS; sin esto la cookie segura no se enviaría
app.set('trust proxy', 1);

// Para mantener una sola sesión activa, sin tener que escribir una api-key a cada petición de postman
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: 'auto'
    }
}));

// Conectar MongoDB
conectarDB();

const authRoutes = require('./routes/auth.routes');
const categoryRoutes = require('./routes/categories.routes');
const blogRoutes = require('./routes/blogs.routes');
const postRoutes = require('./routes/posts.routes');
const commentRoutes = require('./routes/comments.routes');
const reactionRoutes = require('./routes/reactions.routes');
const userRoutes = require('./routes/users.routes');
const reportRoutes = require('./routes/reports.routes');
const uploadRoutes = require('./routes/uploads.routes');
const summaryRoutes = require('./routes/summary.routes');
const errorMiddleware = require('./middlewares/error.middleware');

// Rutas
app.get('/api', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'APIS de MJL funcionando'
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/reactions', reactionRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/summary', summaryRoutes);
app.use('/api', errorMiddleware.rutaNoEncontrada);

// imágenes subidas
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// pantallas del frontend
app.use(express.static(path.join(__dirname, '../FRONTEND')));

app.use(errorMiddleware.manejarErrores);

// Iniciar servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en puerto ${PORT}`);
});
