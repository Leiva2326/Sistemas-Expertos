require('dotenv').config();

const express = require('express');

const conectarDB = require('./config/database');

const app = express();

app.use(express.json());

// Conectar MongoDB
conectarDB();

// Rutas
app.get('/api', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'APIS de MJL funcionando'
    });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en puerto ${PORT}`);
});
