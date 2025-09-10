const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Get user's cart
router.get('/', auth, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id })
      .populate('items.product', 'name price image stock description');
    
    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
      await cart.save();
    }
    
    // Filter out items with unavailable products
    const validItems = cart.items.filter(item => item.product && item.product.stock > 0);
    
    // If some items were filtered out, update the cart
    if (validItems.length !== cart.items.length) {
      console.log(`Cleaned up cart: removed ${cart.items.length - validItems.length} unavailable items`);
      cart.items = validItems;
      await cart.save();
    }
    
    res.json(cart.items);
  } catch (err) {
    console.error('Error fetching cart:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Validate cart items (check availability)
router.get('/validate', auth, async (req, res) => {
  try {
    console.log('Cart validation request for user:', req.user.id);
    
    const cart = await Cart.findOne({ user: req.user.id })
      .populate('items.product', 'name price image stock description');
    
    console.log('Cart found:', cart ? 'yes' : 'no', 'Items:', cart?.items?.length || 0);
    
    if (!cart || cart.items.length === 0) {
      console.log('Cart is empty, returning valid');
      return res.json({ valid: true, issues: [] });
    }

    const issues = [];
    
    for (const item of cart.items) {
      console.log('Checking item:', item._id, 'Product:', item.product ? item.product.name : 'null');
      
      if (!item.product) {
        issues.push({
          itemId: item._id,
          message: 'Product no longer available',
          type: 'unavailable'
        });
      } else if (item.product.stock < item.quantity) {
        issues.push({
          itemId: item._id,
          productName: item.product.name,
          message: `Only ${item.product.stock} items available`,
          type: 'insufficient_stock'
        });
      }
    }

    console.log('Validation complete. Issues found:', issues.length);
    res.json({ 
      valid: issues.length === 0, 
      issues 
    });
  } catch (err) {
    console.error('Error validating cart:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add item to cart
router.post('/add', auth, async (req, res) => {
  try {
    console.log('Add to cart request:', { body: req.body, user: req.user.id });
    const { productId, quantity } = req.body;

    // Validate input
    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: 'Valid quantity is required' });
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    console.log('Product found:', { id: product._id, name: product.name, stock: product.stock });

    // Check if product is in stock
    if (product.stock < quantity) {
      return res.status(400).json({ message: 'Not enough stock available' });
    }

    let cart = await Cart.findOne({ user: req.user.id });
    console.log('Existing cart:', cart ? 'found' : 'not found');
    
    if (!cart) {
      // Create new cart if it doesn't exist
      console.log('Creating new cart');
      cart = new Cart({
        user: req.user.id,
        items: [{ product: productId, quantity }]
      });
    } else {
      // Check if product already exists in cart
      const existingItem = cart.items.find(item => 
        item.product.toString() === productId
      );

      if (existingItem) {
        // Update quantity if product exists
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > product.stock) {
          return res.status(400).json({ message: 'Not enough stock available' });
        }
        existingItem.quantity = newQuantity;
        console.log('Updated existing item quantity to:', newQuantity);
      } else {
        // Add new item if product doesn't exist
        cart.items.push({ product: productId, quantity });
        console.log('Added new item to cart');
      }
    }

    console.log('Saving cart...');
    await cart.save();
    console.log('Cart saved successfully');
    
    // Populate product details before sending response
    await cart.populate('items.product', 'name price image stock description');
    
    res.status(200).json(cart);
  } catch (err) {
    console.error('Error adding item to cart:', err);
    console.error('Error stack:', err.stack);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    if (err.message && err.message.includes('Not enough stock')) {
      return res.status(400).json({ message: err.message });
    }
    if (err.message && err.message.includes('Product not found')) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// Update cart item quantity
router.put('/:itemId', auth, async (req, res) => {
  try {
    const { quantity } = req.body;
    
    // Validate input
    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: 'Valid quantity is required' });
    }

    const cart = await Cart.findOne({ user: req.user.id });
    
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const item = cart.items.id(req.params.itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    const product = await Product.findById(item.product);
    if (!product) {
      return res.status(404).json({ message: 'Product no longer available' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ 
        message: `Only ${product.stock} items available for ${product.name}` 
      });
    }

    item.quantity = quantity;
    await cart.save();
    
    await cart.populate('items.product', 'name price image stock description');
    res.json(cart.items);
  } catch (err) {
    console.error('Error updating cart item:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid item ID' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove item from cart
router.delete('/:itemId', auth, async (req, res) => {
  try {
    console.log('Remove item request:', { itemId: req.params.itemId, user: req.user.id });
    
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      console.log('Cart not found for user:', req.user.id);
      return res.status(404).json({ message: 'Cart not found' });
    }

    console.log('Cart items before removal:', cart.items.map(item => ({ id: item._id, product: item.product })));

    const itemExists = cart.items.some(item => item._id.toString() === req.params.itemId);
    if (!itemExists) {
      console.log('Item not found in cart:', req.params.itemId);
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    cart.items = cart.items.filter(item => item._id.toString() !== req.params.itemId);
    await cart.save();
    
    console.log('Item removed successfully, remaining items:', cart.items.length);
    
    await cart.populate('items.product', 'name price image stock description');
    res.json(cart.items);
  } catch (err) {
    console.error('Error removing item from cart:', err);
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid item ID' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 