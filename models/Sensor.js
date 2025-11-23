const mongoose = require('mongoose');

const sensorSchema = new mongoose.Schema({
    node_id: {
        type: Number,
        required: true
    },
    temperature: {
        type: Number,
        required: true
    },
    soilMoisture: {
        type: Number,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    received_at: {
        type: Date,
        default: Date.now
    }
});

// Create indexes for better query performance
sensorSchema.index({ node_id: 1, timestamp: -1 });

// Use explicit collection name 'lorawan_data' so generated sensor documents are written
// to that collection (instead of the default 'sensors').
module.exports = mongoose.model('Sensor', sensorSchema, 'lorawan_data');