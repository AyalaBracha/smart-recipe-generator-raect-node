// server/server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const productRouter = require('./routes/productRouter');
const recipeRouter = require('./routes/recipeRouter');
const emailRouter = require('./routes/emailRouter');

const app = express();
const PORT = process.env.PORT || 7276;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes
app.use('/api/Category', productRouter);
app.use('/api/Recipe', recipeRouter);
app.use('/api/Email', emailRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Recipe Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Recipe Server is running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`⏰ Started at: ${new Date().toLocaleString()}`);
});