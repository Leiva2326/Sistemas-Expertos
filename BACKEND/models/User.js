const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    username: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    passwordHash: {
        type: String,
        required: function () {
            return !this.googleId;
        }
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    // si es false, la cuenta no puede entrar hasta verificar el correo (las cuentas antiguas no lo tienen)
    emailVerified: {
        type: Boolean
    },
    // select: false para que el código enviado por correo nunca salga en las respuestas
    codeHash: {
        type: String,
        select: false
    },
    codeExpires: {
        type: Date,
        select: false
    },
    codeAttempts: {
        type: Number,
        default: 0,
        select: false
    },
    role: {
        type: String,
        enum: ['author', 'admin'],
        default: 'author'
    },
    bio: {
        type: String,
        maxlength: 160
    },
    avatarUrl: {
        type: String
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

module.exports = User;
