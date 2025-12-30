// server/routes/emailRouter.js
const express = require('express');
const router = express.Router();
const emailController = require('../controllers/emailController');

// POST /api/Email/send - שליחת מייל
router.post('/send', emailController.sendEmail);

module.exports = router;