// server/config/dbConn.js

// In-memory database לפרויקט המתכונים
const inMemoryDB = {
  categories: [
    { id: 1, name: 'פירות', image: '🍎' },
    { id: 2, name: 'ירקות', image: '🥕' },
    { id: 3, name: 'לחמים', image: '🍞' },
    { id: 4, name: 'משקאות', image: '☕' }
  ],
  products: [
    { id: 1, name: 'תפוח', image: '🍎', categoryId: 1 },
    { id: 2, name: 'בננה', image: '🍌', categoryId: 1 },
    { id: 3, name: 'גזר', image: '🥕', categoryId: 2 },
    { id: 4, name: 'עגבנייה', image: '🍅', categoryId: 2 },
    { id: 5, name: 'לחם מלא', image: '🍞', categoryId: 3 },
    { id: 6, name: 'קפה', image: '☕', categoryId: 4 }
  ],
  nextCategoryId: 5,
  nextProductId: 7
};

module.exports = { inMemoryDB };