import FoodModel from '../models/foodModel.js';

// @desc    Get all food items
// @route   GET /api/food
// @access  Public
export const getFoods = async (req, res) => {
  try {
    const category = req.query.category;
    const query = {};
    if (category) {
      query.category = category;
    }
    const foods = await FoodModel.find(query);
    res.json(foods);
  } catch (error) {
    console.error('Get foods error:', error);
    res.status(500).json({ message: 'Server error retrieving food items' });
  }
};

// @desc    Get single food item
// @route   GET /api/food/:id
// @access  Public
export const getFoodById = async (req, res) => {
  try {
    const food = await FoodModel.findById(req.params.id);
    if (food) {
      res.json(food);
    } else {
      res.status(404).json({ message: 'Food item not found' });
    }
  } catch (error) {
    console.error('Get food by id error:', error);
    res.status(500).json({ message: 'Server error retrieving food item' });
  }
};

// @desc    Create new food item
// @route   POST /api/food
// @access  Private/Admin
export const createFood = async (req, res) => {
  const { name, description, price, image, category, available } = req.body;

  try {
    if (!name || !description || !price || !image || !category) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const food = await FoodModel.create({
      name,
      description,
      price: Number(price),
      image,
      category,
      available: available !== undefined ? available : true
    });

    res.status(201).json(food);
  } catch (error) {
    console.error('Create food error:', error);
    res.status(500).json({ message: 'Server error creating food item' });
  }
};

// @desc    Update food item
// @route   PUT /api/food/:id
// @access  Private/Admin
export const updateFood = async (req, res) => {
  const { name, description, price, image, category, available } = req.body;

  try {
    const food = await FoodModel.findById(req.params.id);

    if (food) {
      const updateData = {
        name: name || food.name,
        description: description || food.description,
        price: price !== undefined ? Number(price) : food.price,
        image: image || food.image,
        category: category || food.category,
        available: available !== undefined ? available : food.available
      };

      const updatedFood = await FoodModel.findByIdAndUpdate(req.params.id, updateData, { new: true });
      res.json(updatedFood);
    } else {
      res.status(404).json({ message: 'Food item not found' });
    }
  } catch (error) {
    console.error('Update food error:', error);
    res.status(500).json({ message: 'Server error updating food item' });
  }
};

// @desc    Delete food item
// @route   DELETE /api/food/:id
// @access  Private/Admin
export const deleteFood = async (req, res) => {
  try {
    const food = await FoodModel.findById(req.params.id);

    if (food) {
      await FoodModel.findByIdAndDelete(req.params.id);
      res.json({ message: 'Food item removed successfully' });
    } else {
      res.status(404).json({ message: 'Food item not found' });
    }
  } catch (error) {
    console.error('Delete food error:', error);
    res.status(500).json({ message: 'Server error deleting food item' });
  }
};
