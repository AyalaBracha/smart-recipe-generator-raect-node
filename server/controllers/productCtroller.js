// server/controllers/productCtroller.js
const { inMemoryDB } = require('../config/dbConn');

// ===== קטגוריות =====

// GET /api/Category - כל הקטגוריות
const getAllCategories = (req, res) => {
  try {
    console.log('📥 GET /api/Category - שליפת כל הקטגוריות');
    res.json(inMemoryDB.categories);
  } catch (error) {
    console.error('❌ שגיאה בשליפת קטגוריות:', error);
    res.status(500).json({ message: 'שגיאת שרת' });
  }
};

// POST /api/Category - הוספת קטגוריה
const addCategory = (req, res) => {
  try {
    const { name, image } = req.body;

    if (!name || !image) {
      return res.status(400).json({ message: 'שם ואייקון הם שדות חובה' });
    }

    const newCategory = {
      id: inMemoryDB.nextCategoryId++,
      name,
      image
    };

    inMemoryDB.categories.push(newCategory);
    console.log('✅ קטגוריה חדשה נוספה:', newCategory);

    res.status(201).json(newCategory);
  } catch (error) {
    console.error('❌ שגיאה בהוספת קטגוריה:', error);
    res.status(500).json({ message: 'שגיאת שרת' });
  }
};

// ===== מוצרים =====

// GET /api/Category/:categoryId/products - מוצרים לפי קטגוריה
const getProductsByCategory = (req, res) => {
  try {
    const { categoryId } = req.params;
    console.log(`📥 GET /api/Category/${categoryId}/products`);

    const products = inMemoryDB.products.filter(
      p => p.categoryId === parseInt(categoryId)
    );

    res.json(products);
  } catch (error) {
    console.error('❌ שגיאה בשליפת מוצרים:', error);
    res.status(500).json({ message: 'שגיאת שרת' });
  }
};

// GET /api/Category/product/:productId - מוצר בודד
const getProductById = (req, res) => {
  try {
    const { productId } = req.params;
    console.log(`📥 GET /api/Category/product/${productId}`);

    const product = inMemoryDB.products.find(p => p.id === parseInt(productId));

    if (!product) {
      return res.status(404).json({ message: 'מוצר לא נמצא' });
    }

    res.json(product);
  } catch (error) {
    console.error('❌ שגיאה בשליפת מוצר:', error);
    res.status(500).json({ message: 'שגיאת שרת' });
  }
};

// POST /api/Category/product - הוספת מוצר
const addProduct = (req, res) => {
  try {
    const { name, image, categoryId } = req.body;

    if (!name || !image || !categoryId) {
      return res.status(400).json({ message: 'כל השדות הם חובה' });
    }

    const newProduct = {
      id: inMemoryDB.nextProductId++,
      name,
      image,
      categoryId: parseInt(categoryId)
    };

    inMemoryDB.products.push(newProduct);
    console.log('✅ מוצר חדש נוסף:', newProduct);

    res.status(201).json(newProduct);
  } catch (error) {
    console.error('❌ שגיאה בהוספת מוצר:', error);
    res.status(500).json({ message: 'שגיאת שרת' });
  }
};

module.exports = {
  getAllCategories,
  addCategory,
  getProductsByCategory,
  getProductById,
  addProduct
};