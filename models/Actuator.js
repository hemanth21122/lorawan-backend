const mongoose = require('mongoose');

const actuatorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        enum: ['speaker', 'laser']
    },
    active: {
        type: Boolean,
        default: false
    },
    mode: {
        type: String,
        enum: ['auto', 'manual'],
        default: 'manual'
    },
    last_activated: {
        type: Date,
        default: null
    },
    created_at: {
        type: Date,
        default: Date.now
    },
    updated_at: {
        type: Date,
        default: Date.now
    }
});

// Update the updated_at timestamp before saving
actuatorSchema.pre('save', function (next) {
    this.updated_at = new Date();
    if (this.active && !this.last_activated) {
        this.last_activated = new Date();
    }
    next();
});

module.exports = mongoose.model('Actuator', actuatorSchema);