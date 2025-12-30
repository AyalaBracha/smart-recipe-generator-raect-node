// server/routes/productRouter.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productCtroller');

// קטגוריות
router.get('/', productController.getAllCategories);
router.post('/', productController.addCategory);

// מוצרים
router.get('/:categoryId/products', productController.getProductsByCategory);
router.get('/product/:productId', productController.getProductById);
router.post('/product', productController.addProduct);

module.exports = router;