// server/models/recipemodel.js

class Recipe {
  constructor(data) {
    this.title = data.title;
    this.description = data.description || '';
    this.ingredients = data.ingredients || [];
    this.instructions = data.instructions || [];
    this.nutrition = data.nutrition || {
      caloriesTotal: 0,
      caloriesPerServing: 0,
      proteinPerServing: '0g',
      carbsPerServing: '0g',
      fatPerServing: '0g'
    };
    this.notes = data.notes || [];
    this.imageBase64 = data.imageBase64 || null;
  }
}

module.exports = Recipe;