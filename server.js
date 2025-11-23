const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const authRoutes = require('./routes/auth');
const sensorRoutes = require('./routes/sensors');
const actuatorRoutes = require('./routes/actuators');
const { authenticateToken } = require('./middleware/auth');
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
// Default to the 'lorawan_data' database when MONGODB_URI is not provided
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/lorawan_data')
    .then(async () => {
        console.log('Connected to MongoDB');

        // If there are no users in the DB, create a default user for convenience (dev only).
        try {
            const userCount = await User.countDocuments();
            if (userCount === 0) {
                const defaultEmail = process.env.DEFAULT_USER_EMAIL || 'default@local';
                const defaultPassword = process.env.DEFAULT_USER_PASSWORD || 'changeme';
                const defaultName = process.env.DEFAULT_USER_NAME || 'Default User';
                const user = new User({ fullName: defaultName, email: defaultEmail, password: defaultPassword });
                await user.save();
                console.log(`Created default user: ${defaultEmail} / ${defaultPassword}`);
            } else {
                console.log(`Users in DB: ${userCount}`);
            }
        } catch (err) {
            console.error('Default user creation error:', err);
        }

        // NOTE: Random data generation is disabled
        // To re-enable, uncomment the following code:
        /*
        // Start data generation after successful database connection
        const sensorController = require('./controllers/sensorController');

        // Generate new data every 2 seconds
        setInterval(async () => {
            try {
                await sensorController.generateAndSaveData();
            } catch (error) {
                console.error('Error generating sensor data:', error);
            }
        }, 2000);
        */
    })
    .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sensors', authenticateToken, sensorRoutes);
app.use('/api/actuators', authenticateToken, actuatorRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

const HOST = process.env.HOST || '0.0.0.0';

// Listen on all interfaces by default so the server is reachable on the LAN
app.listen(PORT, '0.0.0.0', () => {
  console.log("Server running on 0.0.0.0:3001");
});
