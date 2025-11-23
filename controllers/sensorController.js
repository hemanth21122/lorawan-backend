const mongoose = require('mongoose');
const Sensor = require('../models/Sensor');
const SensorSettings = require('../models/SensorSettings');
require('dotenv').config();

// Function to generate random sensor data with realistic variations
function generateSensorData(prevData) {
    if (prevData) {
        const tempChange = (Math.random() - 0.5) * 2.5;   // -1.25 to +1.25 °C
        const soilChange = (Math.random() - 0.5) * 8;    // -4 to +4 %

        return {
            temperature: Math.max(0, Math.min(60, prevData.temperature + tempChange)),
            soilMoisture: Math.max(0, Math.min(100, prevData.soilMoisture + soilChange))
        };
    }

    // Initial data when DB is empty
    return {
        temperature: 20 + Math.random() * 15,   // 20–35 °C
        soilMoisture: 40 + Math.random() * 30   // 40–70 %
    };
}

// Store previously generated data
let currentData = generateSensorData();

// Generate & save new sensor reading
async function generateAndSaveData() {
    try {
        currentData = generateSensorData(currentData);

        const sensorData = new Sensor({
            node_id: 1,
            temperature: currentData.temperature,
            soilMoisture: currentData.soilMoisture,
            timestamp: new Date()
        });

        await sensorData.save();
        return currentData;
    } catch (error) {
        console.error('Error generating sensor data:', error);
        throw error;
    }
}

// API: Get live sensor data
async function getCurrentData(req, res) {
    try {
        const [settings, latestData] = await Promise.all([
            SensorSettings.getSettings(),
            Sensor.findOne().sort({ timestamp: -1 })
        ]);

        if (!latestData) {
            return res.json({
                temperature: 0,
                soilMoisture: 0,
                temperatureThreshold: settings.temperatureThreshold,
                soilMoistureThreshold: settings.soilMoistureThreshold
            });
        }

        res.json({
            temperature: parseFloat(latestData.temperature),
            soilMoisture: parseFloat(latestData.soilMoisture),
            temperatureThreshold: settings.temperatureThreshold,
            soilMoistureThreshold: settings.soilMoistureThreshold
        });

    } catch (error) {
        console.error('Error getting sensor data:', error);
        res.status(500).json({ error: 'Failed to get sensor data' });
    }
}

// API: Update thresholds
async function updateThresholds(req, res) {
    try {
        const { temperature, soilMoisture } = req.body;

        if (typeof temperature !== 'number' || typeof soilMoisture !== 'number') {
            return res.status(400).json({ error: 'Invalid threshold values' });
        }

        const settings = await SensorSettings.getSettings();
        settings.temperatureThreshold = temperature;
        settings.soilMoistureThreshold = soilMoisture;
        settings.lastUpdated = new Date();
        await settings.save();

        res.json({
            message: "Thresholds updated",
            temperatureThreshold: settings.temperatureThreshold,
            soilMoistureThreshold: settings.soilMoistureThreshold
        });

    } catch (error) {
        console.error('Error updating thresholds:', error);
        res.status(500).json({ error: 'Failed to update thresholds' });
    }
}

module.exports = {
    getCurrentData,
    updateThresholds,
    generateAndSaveData
};
