require("dotenv").config();

const app = require("./app");
const { initializeDatabase } = require('./config/initDb');

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        await initializeDatabase();
        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
}

startServer();