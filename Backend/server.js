const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');

// Route imports
const authRoutes = require('./src/routes/authRoutes');
const universityRoutes = require('./src/routes/universityRoutes');
const courseRoutes = require('./src/routes/courseRoutes');
const topicRoutes = require('./src/routes/topicRoutes');
const resourceRoutes = require('./src/routes/resourceRoutes');
const discoveryRoutes = require('./src/routes/discoveryRoutes');
const lecturerRoutes = require('./src/routes/lecturerRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const notificationRoutes = require('./src/routes/notificationRoutes');
const assessmentRoutes = require('./src/routes/assessmentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
const allowedOrigins = process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : ['http://localhost:5173'];
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl) or if in allowed list
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
        callback(null, true);
      } else {
        callback(new Error('Blocked by CORS policy'));
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Static uploads folder for locally uploaded materials
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Root & Healthcheck endpoint
app.get('/api/health', async (req, res) => {
  try {
    const dbTest = await db.query('SELECT NOW() as current_time');
    res.json({
      status: 'healthy',
      service: 'UniLearn Academic Discovery Platform API',
      timestamp: dbTest.rows[0].current_time,
      version: '1.0.0'
    });
  } catch (err) {
    res.status(500).json({
      status: 'unhealthy',
      database: 'disconnected',
      error: err.message
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/universities', universityRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/discovery', discoveryRoutes);
app.use('/api/lecturer', lecturerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/assessments', assessmentRoutes);

// Fallback 404 for undefined routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
});

// Error handling middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🎓 UniLearn Backend API running on port ${PORT}`);
  console.log(`🌍 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`🚀 Academic Resource Discovery Platform Ready!`);
  console.log(`====================================================`);
});
