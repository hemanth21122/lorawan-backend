const express = require('express');
const router = express.Router();
const Sensor = require('../models/Sensor');
const SensorSettings = require('../models/SensorSettings');

// POST: Receive sensor data
router.post('/data', async (req, res) => {
    try {
        const { node_id, temperature, soilMoisture } = req.body;

        // Validate data
        if (!node_id || temperature === undefined || soilMoisture === undefined) {
            return res.status(400).json({
                error: 'Missing required fields',
                required: ['node_id', 'temperature', 'soilMoisture']
            });
        }

        // Create new sensor data document
        const sensorData = new Sensor({
            node_id,
            temperature: parseFloat(temperature).toFixed(2),
            soilMoisture: parseFloat(soilMoisture).toFixed(2),
            timestamp: new Date()
        });

        // Save to MongoDB
        const savedData = await sensorData.save();
        const settings = await SensorSettings.getSettings();

        console.log(`✓ Data saved for Node ${node_id}: Temperature=${temperature}, Soil Moisture=${soilMoisture}`);

        res.status(200).json({
            success: true,
            message: 'Data saved successfully',
            data: {
                temperature: parseFloat(savedData.temperature),
                soilMoisture: parseFloat(savedData.soilMoisture),
                timestamp: savedData.timestamp,
                temperatureThreshold: settings.temperatureThreshold,
                soilMoistureThreshold: settings.soilMoistureThreshold
            }
        });
    } catch (error) {
        console.error('Error saving data:', error);
        res.status(500).json({
            error: 'Failed to save data',
            details: error.message
        });
    }
});

// GET: Get current sensor data
router.get('/current', async (req, res) => {
    try {
        const [latestData, settings] = await Promise.all([
            Sensor.findOne().sort({ timestamp: -1 }),
            SensorSettings.getSettings()
        ]);

        const response = {
            timestamp: latestData ? latestData.timestamp : new Date(),
            temperature: latestData ? parseFloat(latestData.temperature) : 0,
            soilMoisture: latestData ? parseFloat(latestData.soilMoisture) : 0,
            temperatureThreshold: parseFloat(settings.temperatureThreshold),
            soilMoistureThreshold: parseFloat(settings.soilMoistureThreshold),
            node_id: latestData ? latestData.node_id : 1
        };

        res.json(response);
    } catch (error) {
        console.error('Error fetching current data:', error);
        res.status(500).json({
            error: 'Failed to fetch current data',
            details: error.message
        });
    }
});

// POST: Update thresholds
router.post('/thresholds', async (req, res) => {
    try {
        const { temperature, soilMoisture } = req.body;

        if (typeof temperature !== 'number' || typeof soilMoisture !== 'number') {
            return res.status(400).json({
                error: 'Invalid threshold values',
                required: ['temperature', 'soilMoisture']
            });
        }

        const settings = await SensorSettings.getSettings();
        settings.temperatureThreshold = temperature;
        settings.soilMoistureThreshold = soilMoisture;
        settings.lastUpdated = new Date();
        await settings.save();

        const latestData = await Sensor.findOne().sort({ timestamp: -1 });

        res.json({
            temperature: latestData ? latestData.temperature : 0,
            soilMoisture: latestData ? latestData.soilMoisture : 0,
            temperatureThreshold: settings.temperatureThreshold,
            soilMoistureThreshold: settings.soilMoistureThreshold
        });
    } catch (error) {
        console.error('Error updating thresholds:', error);
        res.status(500).json({
            error: 'Failed to update thresholds',
            details: error.message
        });
    }
});

// GET: Get sensor history
router.get('/history', async (req, res) => {
    try {
        const data = await Sensor.find()
            .sort({ timestamp: -1 })
            .limit(100);

        const formattedData = data.map(reading => ({
            timestamp: reading.timestamp,
            temperature: parseFloat(reading.temperature),
            soilMoisture: parseFloat(reading.soilMoisture),
            node_id: reading.node_id
        }));

        res.json({
            success: true,
            count: formattedData.length,
            data: formattedData
        });
    } catch (error) {
        console.error('Error fetching history:', error);
        res.status(500).json({
            error: 'Failed to fetch history',
            details: error.message
        });
    }
});

module.exports = router;
