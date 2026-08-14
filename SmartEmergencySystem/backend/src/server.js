const express = require('express');
require('dotenv').config();

const authRoutes = require('../routes/authRoutes');
const userRoutes = require('../routes/userRoutes');
const emergencyRoutes = require('../routes/emergencyRoutes');
const fleetRoutes = require('../routes/fleetRoutes');
const hospitalRoutes = require('../routes/hospitalRoutes');

const app = express();
console.log('### CORRECT SERVER.JS IS RUNNING ###');


// ======================================================
// CORS
// ======================================================

app.use((req, res, next) => {
    const origin = req.headers.origin;

    console.log('Request Origin:', origin);

    if (
        origin === 'http://localhost:5174' ||
        origin === 'http://127.0.0.1:5174' ||
        origin === 'http://localhost:5173' ||
        origin === 'http://127.0.0.1:5173'
    ) {
        res.header('Access-Control-Allow-Origin', origin);
    }

    res.header(
        'Access-Control-Allow-Credentials',
        'true'
    );

    res.header(
        'Access-Control-Allow-Methods',
        'GET,POST,PUT,DELETE,PATCH,OPTIONS'
    );

    res.header(
        'Access-Control-Allow-Headers',
        'Origin, X-Requested-With, Content-Type, Accept, Authorization'
    );

    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }

    next();
});




// ======================================================
// BODY PARSER
// ======================================================

app.use(express.json());


// ======================================================
// ROUTES
// ======================================================

app.use('/api/auth', authRoutes);

app.use('/api/users', userRoutes);

app.use('/api/emergencies', emergencyRoutes);

app.use('/api/hospitals', hospitalRoutes);

app.use('/api', fleetRoutes);


// ======================================================
// HEALTH CHECK
// ======================================================

app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'UP',
        message: 'Smart Emergency Node Backend is running'
    });
});


// ======================================================
// 404
// ======================================================

app.use((req, res) => {
    res.status(404).json({
        error: 'Route not found',
        message: `${req.method} ${req.originalUrl} not found`
    });
});


// ======================================================
// ERROR HANDLER
// ======================================================

app.use((err, req, res, next) => {
    console.error('Backend error:', err);

    res.status(500).json({
        error: 'Internal server error',
        message: err.message
    });
});


// ======================================================
// START SERVER
// ======================================================

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});