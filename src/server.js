const app = require('./app');
const connectDB = require('./config/db');
const config = require('./config');

const startServer = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        // Start Express server
        app.listen(config.port, () => {
            console.log(`\n🚀 FinTrack API Server running in ${config.nodeEnv} mode on port ${config.port}`);
            console.log(`   Health check: http://localhost:${config.port}/api/health\n`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION:', err.message);
    process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION:', err.message);
    process.exit(1);
});

startServer();
