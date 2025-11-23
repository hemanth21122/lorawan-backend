const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    temperatureThreshold: Number,
    soilMoistureThreshold: Number,
    lastUpdated: Date
});

settingsSchema.statics.getSettings = async function () {
    let settings = await this.findOne();
    if (!settings) {
        settings = await this.create({
            temperatureThreshold: 30,
            soilMoistureThreshold: 40,
            lastUpdated: new Date()
        });
    }
    return settings;
};

module.exports = mongoose.model('SensorSettings', settingsSchema);
