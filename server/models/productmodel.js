// server/models/productmodel.js

class Category {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.image = data.image || '📁';
  }
}

class Product {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.image = data.image || '🍎';
    this.categoryId = data.categoryId;
  }
}

module.exports = { Category, Product };