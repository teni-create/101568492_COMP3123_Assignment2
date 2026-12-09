require('dotenv').config();
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const errorHandler = require('./middleware/errorHandler');
const connectDatabase = require('./config/database');
const express = require('express');
const logger = require('./config/logger');
const requestLogger = require('./middleware/requestLogger');
const helmet = require('helmet');
const cors = require('cors');
const path = require('node:path');

const app = express();
const PORT = process.env.PORT || 3000;

// Vercel overwrites X-Forwarded-For with the connecting client address.
if (process.env.VERCEL === '1') {
    app.set('trust proxy', 1);
}

app.use(requestLogger);
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        const error = new Error('Origin is not allowed by CORS');
        error.status = 403;
        return callback(error);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads'), {
    fallthrough: false,
    index: false
}));

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'API is running'
    });
});
// Await the shared database connection before handling API operations.
app.use('/api/v1', async (req, res, next) => {
    try {
        await connectDatabase();
        next();
    } catch (error) {
        next(error);
    }
});

app.use('/api/v1/user', userRoutes);
app.use('/api/v1/emp', employeeRoutes);

app.use((req, res) => {
    res.status(404).json({
        status: 'error',
        message: 'Route not found'
    });
});

app.use(errorHandler);

async function startServer() {
    try {
        await connectDatabase();

        logger.info('Database connected');

        app.listen(PORT, () => {
            logger.info('Server started', { port: PORT });
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        logger.error('Server startup failed', {
            errorType: error.name
        });

        console.error(
            'Startup failed. Check your database configuration and Atlas access.'
        );

        process.exitCode = 1;
    }
}

if (require.main === module && process.env.VERCEL !== '1') {
    startServer();
}

module.exports = app;
