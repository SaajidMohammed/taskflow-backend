const express = require('express');
const bodyParser = require('body-parser'); // Middleware to parse request bodies
const todoRoutes = require('./routes/todoRoutes');
const cors = require('cors'); // Essential for connecting frontend (React Native)

const app = express();
const PORT = process.env.PORT || 3000; // Use port 3000

// --- Middleware ---

// Enable CORS for all origins, allowing your React Native app to connect
app.use(cors({
    origin: '*', 
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
}));

// Parse incoming requests with JSON payloads
app.use(express.json()); 
app.use(bodyParser.urlencoded({ extended: true }));

// --- Routes ---

// The /api/todos endpoint uses the routes defined in todoRoutes.js
app.use('/api/todos', todoRoutes);

// Simple root route
app.get('/', (req, res) => {
    res.send('Welcome to the TaskFlow API.');
});

// --- Start Server ---
app.listen(PORT, () => {
    console.log(`\nServer is running on port ${PORT}`);
    console.log(`Access the API at: http://localhost:${PORT}/api/todos`);
    // Ensure the database connection test runs (imported when controllers/db.config is required)
    require('./config/db.js'); 
});