const mongoose = require('mongoose');

const reactionSchema = new mongoose.Schema({
    postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['like'],
        default: 'like'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// solo se puede dar 1 like por persona
reactionSchema.index({ postId: 1, userId: 1 }, { unique: true });

const Reaction = mongoose.model('Reaction', reactionSchema);

module.exports = Reaction;
