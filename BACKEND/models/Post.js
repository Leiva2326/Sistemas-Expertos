const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    blogId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Blog',
        required: true
    },
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        maxlength: 120
    },
    slug: {
        type: String,
        required: true,
        unique: true
    },
    excerpt: {
        type: String,
        maxlength: 300
    },
    content: {
        type: String
    },
    coverUrl: {
        type: String
    },
    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        default: null
    },
    tags: {
        type: [String]
    },
    status: {
        type: String,
        enum: ['draft', 'published', 'archived', 'hidden'],
        default: 'draft'
    },
    publishedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

const Post = mongoose.model('Post', postSchema);

module.exports = Post;
