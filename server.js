const express = require('express');
const app = express();
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes); 

app.get('/', (req, res) => {
    res.json({ 
        message: 'Profile-Based Task Management API',
        status: 'Running',
        endpoints: {
            auth: '/api/auth',
            tasks: '/api/tasks'
        }
    });
});

app.use((req, res) => {
    res.status(404).json({
    message: `Cannot ${req.method} ${req.originalUrl}`,
    status: 'Not Found'});
});

app.use((err, req, res, next) => {
    console.error("Error:", err.message);
    res.status(500).json({ 
        message: "Internal Server Error" 
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

