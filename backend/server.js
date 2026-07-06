require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { sequelize, connectDB } = require('./config/db');
require('./models'); // registers models + associations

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
  // Creates tables automatically if they don't exist yet (fine for this test project)
  await sequelize.sync();
  console.log('Database tables synced');
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

start();


