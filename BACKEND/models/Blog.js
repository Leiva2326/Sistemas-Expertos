const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true,
        maxlength: 60
    },
    description: {
        type: String,
        maxlength: 200
    },
    slug: {
        type: String,
        required: true,
        unique: true
    },
    logoUrl: {
        type: String
    },
    coverUrl: {
        type: String
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    }
}, { timestamps: true });

const Blog = mongoose.model('Blog', blogSchema);

module.exports = Blog;
