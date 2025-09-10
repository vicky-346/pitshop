const mongoose = require('mongoose');
const Product = require('./models/Product');

const pitShopProducts = [
  // Engine Parts
  {
    name: 'High Performance Air Filter',
    description: 'K&N High Flow Air Filter for improved engine breathing and performance',
    price: 4500,
    stock: 25,
    category: 'Engine Parts',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },
  {
    name: 'Racing Spark Plugs Set',
    description: 'NGK Iridium Racing Spark Plugs - Set of 4 for high performance engines',
    price: 3200,
    stock: 15,
    category: 'Engine Parts',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },
  {
    name: 'Performance Camshaft',
    description: 'High lift performance camshaft for increased power and torque',
    price: 18500,
    stock: 8,
    category: 'Engine Parts',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },

  // Suspension & Steering
  {
    name: 'Coilover Suspension Kit',
    description: 'Adjustable coilover suspension system for track and street use',
    price: 45000,
    stock: 12,
    category: 'Suspension & Steering',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },
  {
    name: 'Racing Steering Wheel',
    description: 'Sparco Racing Steering Wheel with quick release hub',
    price: 8500,
    stock: 20,
    category: 'Suspension & Steering',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },
  {
    name: 'Performance Strut Bar',
    description: 'Front strut tower brace for improved chassis rigidity',
    price: 6500,
    stock: 18,
    category: 'Suspension & Steering',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },

  // Brake System
  {
    name: 'Racing Brake Pads',
    description: 'Carbon ceramic racing brake pads for high temperature performance',
    price: 12000,
    stock: 30,
    category: 'Brake System',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },
  {
    name: 'Slotted Brake Rotors',
    description: 'Cross-drilled and slotted brake rotors for improved heat dissipation',
    price: 18500,
    stock: 15,
    category: 'Brake System',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },
  {
    name: 'Brake Fluid - Racing Grade',
    description: 'High temperature DOT 4 racing brake fluid',
    price: 2500,
    stock: 25,
    category: 'Brake System',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },

  // Exhaust System
  {
    name: 'Performance Exhaust System',
    description: 'Stainless steel cat-back exhaust system for enhanced sound and performance',
    price: 35000,
    stock: 10,
    category: 'Exhaust System',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },
  {
    name: 'Racing Headers',
    description: 'Long tube racing headers for maximum power output',
    price: 28000,
    stock: 8,
    category: 'Exhaust System',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },

  // Wheels & Tires
  {
    name: 'Racing Wheels - 18 inch',
    description: 'Lightweight forged racing wheels with racing finish',
    price: 45000,
    stock: 12,
    category: 'Wheels & Tires',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },
  {
    name: 'Racing Tires - 245/40R18',
    description: 'High performance racing tires for track use',
    price: 8500,
    stock: 20,
    category: 'Wheels & Tires',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },

  // Safety Equipment
  {
    name: 'Racing Helmet - Full Face',
    description: 'FIA approved full face racing helmet with visor',
    price: 25000,
    stock: 15,
    category: 'Safety Equipment',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },
  {
    name: 'Racing Harness - 5 Point',
    description: 'FIA approved 5-point racing harness for safety',
    price: 8500,
    stock: 20,
    category: 'Safety Equipment',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },
  {
    name: 'Racing Suit',
    description: 'Fire resistant racing suit with FIA certification',
    price: 15000,
    stock: 12,
    category: 'Safety Equipment',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },

  // Tools & Equipment
  {
    name: 'Racing Jack - Low Profile',
    description: 'Low profile racing jack for ground clearance vehicles',
    price: 12000,
    stock: 8,
    category: 'Tools & Equipment',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },
  {
    name: 'Torque Wrench Set',
    description: 'Professional torque wrench set for precise bolt tightening',
    price: 6500,
    stock: 15,
    category: 'Tools & Equipment',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },

  // Performance Parts
  {
    name: 'Cold Air Intake System',
    description: 'High flow cold air intake system for increased horsepower',
    price: 18500,
    stock: 18,
    category: 'Performance Parts',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },
  {
    name: 'Performance ECU Tune',
    description: 'Custom ECU tuning for maximum power and torque',
    price: 25000,
    stock: 5,
    category: 'Performance Parts',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },

  // Oil & Fluids
  {
    name: 'Racing Motor Oil - 5W-30',
    description: 'High performance synthetic racing motor oil',
    price: 3500,
    stock: 30,
    category: 'Oil & Fluids',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  },
  {
    name: 'Racing Coolant',
    description: 'High performance racing coolant for track use',
    price: 2500,
    stock: 25,
    category: 'Oil & Fluids',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'
  }
];

async function seedPitShopProducts() {
  await mongoose.connect('mongodb://127.0.0.1:27017/iot-webpage', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  
  // Clear existing products
  await Product.deleteMany({});
  console.log('Existing products cleared.');
  
  // Add new PitShop products
  for (const product of pitShopProducts) {
    const newProduct = new Product(product);
    await newProduct.save();
    console.log(`Added: ${product.name}`);
  }
  
  await mongoose.disconnect();
  console.log('PitShop products seeded successfully!');
}

seedPitShopProducts(); 