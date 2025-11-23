const express = require('express');
const router = express.Router();
const Actuator = require('../models/Actuator');

// Get all actuators states
router.get('/', async (req, res) => {
    try {
        const [speaker, laser] = await Promise.all([
            Actuator.findOne({ name: 'speaker' }),
            Actuator.findOne({ name: 'laser' })
        ]);

        // Create default states
        const states = {
            speaker: {
                active: speaker?.active || false,
                mode: speaker?.mode || 'manual'
            },
            laser: {
                active: laser?.active || false,
                mode: laser?.mode || 'manual'
            }
        };

        // Create missing actuators
        const promises = [];
        if (!speaker) {
            promises.push(Actuator.create({ name: 'speaker', active: false, mode: 'manual' }));
        }
        if (!laser) {
            promises.push(Actuator.create({ name: 'laser', active: false, mode: 'manual' }));
        }
        if (promises.length > 0) {
            await Promise.all(promises);
        }

        res.json(states);
    } catch (error) {
        console.error('Error in GET /actuators:', error);
        res.status(500).json({ error: 'Failed to get actuator states' });
    }
});

// Update actuator state
router.post('/', async (req, res) => {
    try {
        const { actuator: actuatorName, active, mode } = req.body;

        if (!actuatorName || typeof active !== 'boolean' || !mode) {
            return res.status(400).json({ error: 'Invalid request body. Required: actuator (string), active (boolean), mode (string)' });
        }

        if (!['speaker', 'laser'].includes(actuatorName)) {
            return res.status(400).json({ error: 'Invalid actuator name. Must be "speaker" or "laser"' });
        }

        if (!['auto', 'manual'].includes(mode)) {
            return res.status(400).json({ error: 'Invalid mode. Must be "auto" or "manual"' });
        }

        let actuator = await Actuator.findOne({ name: actuatorName });
        if (!actuator) {
            actuator = await Actuator.create({ name: actuatorName, active, mode });
        } else {
            actuator.active = active;
            actuator.mode = mode;
            await actuator.save();
        }

        // Get updated states for both actuators
        const [speaker, laser] = await Promise.all([
            Actuator.findOne({ name: 'speaker' }),
            Actuator.findOne({ name: 'laser' })
        ]);

        const states = {
            speaker: {
                active: speaker?.active || false,
                mode: speaker?.mode || 'manual'
            },
            laser: {
                active: laser?.active || false,
                mode: laser?.mode || 'manual'
            }
        };

        res.json(states);
    } catch (error) {
        console.error('Error in POST /actuators:', error);
        res.status(500).json({ error: 'Failed to update actuator state' });
    }
}); module.exports = router;