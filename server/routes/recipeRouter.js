// server/routes/recipeRouter.js
const express = require('express');
const router = express.Router();
const recipeController = require('../controllers/recipeController');

// POST /api/Recipe/generate - יצירת מתכון
router.post('/generate', recipeController.generateRecipe);

module.exports = router;