const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    targetType: {
        type: String,
        enum: ['post', 'comment'],
        required: true
    },
    targetId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reason: {
        type: String,
        required: true,
        maxlength: 300
    },
    status: {
        type: String,
        enum: ['pending', 'resolved', 'dismissed'],
        default: 'pending'
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    reviewedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

// no se puede reportar dos veces lo mismo
reportSchema.index({ targetType: 1, targetId: 1, reportedBy: 1 }, { unique: true });

const Report = mongoose.model('Report', reportSchema);

module.exports = Report;
