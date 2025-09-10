const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  category: {
    type: String,
    required: true,
    enum: [
      'Engine Parts',
      'Suspension & Steering',
      'Brake System',
      'Exhaust System',
      'Fuel System',
      'Cooling System',
      'Electrical Components',
      'Body & Exterior',
      'Interior & Accessories',
      'Wheels & Tires',
      'Performance Parts',
      'Tools & Equipment',
      'Safety Equipment',
      'Racing Gear',
      'Oil & Fluids'
    ]
  },
  image: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', productSchema); 