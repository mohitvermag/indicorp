require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectDB } = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const toolRoutes = require('./routes/toolRoutes');
const issueRoutes = require('./routes/issueRoutes');
const tableRoutes = require('./routes/tableRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tools', toolRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/tables', tableRoutes);

app.get('/', (req, res) => {
  res.send('Tools Issue Management System API is running');
});

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  const server = app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use.`);
      console.error('Stop the existing process or set a different PORT in .env.');
      console.error(`On Windows, run: netstat -ano -p tcp | findstr :${PORT}`);
      process.exit(1);
    }

    console.error('Failed to start server:', error);
    process.exit(1);
  });
};

start();



