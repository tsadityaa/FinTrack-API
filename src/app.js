const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const recordRoutes = require('./routes/record.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const errorHandler = require('./middleware/errorHandler');
const ApiError = require('./utils/ApiError');

const app = express();

// --------------- Security & Utility Middleware ---------------

// Set security HTTP headers
app.use(helmet());

// Enable CORS
app.use(cors());

// Request logging
app.use(morgan('dev'));

// Body parsers
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting — 100 requests per 15 minutes per IP
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        success: false,
        message: 'Too many requests from this IP, please try again after 15 minutes.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api', limiter);

// --------------- Routes ---------------

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'FinTrack API is running',
        timestamp: new Date().toISOString(),
    });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/dashboard', dashboardRoutes);

// --------------- 404 Handler ---------------
app.all('*splat', (req, res, next) => {
    next(ApiError.notFound(`Route ${req.originalUrl} not found`));
});

// --------------- Global Error Handler ---------------
app.use(errorHandler);

module.exports = app;
