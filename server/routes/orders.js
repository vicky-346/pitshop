const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Get user's orders
router.get('/', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('items.product', 'name price image')
      .sort('-createdAt');
    res.json(orders);
  } catch (err) {
    console.error('Error fetching orders:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Debug endpoint to check cart and user data
router.get('/debug', auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id })
      .populate('items.product', 'name price image stock description');
    
    res.json({
      user: req.user.id,
      cart: cart ? {
        items: cart.items,
        itemCount: cart.items.length
      } : null,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('Error in debug endpoint:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new order (requires only authentication, no admin access needed)
router.post('/', auth, async (req, res) => {
  try {
    console.log('Order creation request:', { 
      user: req.user.id, 
      body: req.body,
      timestamp: new Date().toISOString()
    });
    
    const { shippingAddress } = req.body;
    
    if (!shippingAddress) {
      console.log('Order failed: No shipping address provided');
      return res.status(400).json({ message: 'Shipping address is required' });
    }

    const cart = await Cart.findOne({ user: req.user.id })
      .populate('items.product');
    
    console.log('Cart found:', cart ? 'yes' : 'no', 'Items:', cart?.items?.length || 0);
    
    if (!cart || cart.items.length === 0) {
      console.log('Order failed: Cart is empty');
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Clean up cart and check stock availability
    const validItems = [];
    const unavailableItems = [];
    
    console.log('Checking cart items for availability...');
    
    for (const item of cart.items) {
      const product = item.product;
      console.log(`Checking item: ${item._id}, Product: ${product ? product.name : 'null'}, Stock: ${product ? product.stock : 'N/A'}, Quantity: ${item.quantity}`);
      
      if (!product) {
        console.log('Item has no product, marking as unavailable');
        unavailableItems.push('Unknown product');
        continue;
      }
      
      if (product.stock < item.quantity) {
        console.log(`Insufficient stock for ${product.name}: need ${item.quantity}, have ${product.stock}`);
        return res.status(400).json({ 
          message: `Not enough stock available for ${product.name}. Only ${product.stock} items available.`
        });
      }
      
      validItems.push(item);
    }
    
    console.log(`Validation complete: ${validItems.length} valid items, ${unavailableItems.length} unavailable items`);
    
    // If there are unavailable items, clean up the cart and inform user
    if (unavailableItems.length > 0) {
      console.log('Cleaning up cart due to unavailable items');
      // Update cart to remove unavailable items
      cart.items = validItems;
      await cart.save();
      
      return res.status(400).json({ 
        message: `${unavailableItems.length} product(s) in your cart are no longer available and have been removed. Please review your cart and try again.`
      });
    }
    
    // Use only valid items for the order
    cart.items = validItems;

    // Create order items
    const orderItems = cart.items.map(item => ({
      product: item.product._id,
      quantity: item.quantity,
      price: item.product.price
    }));

    console.log('Order items created:', orderItems);

    // Calculate total price
    const totalPrice = orderItems.reduce((total, item) => 
      total + (item.price * item.quantity), 0);

    console.log('Total price calculated:', totalPrice);

    // Create order
    const order = new Order({
      user: req.user.id,
      items: orderItems,
      total: totalPrice,
      status: 'pending',
      shippingAddress
    });

    console.log('Order object created:', order);

    // Update product stock
    console.log('Updating product stock...');
    for (const item of cart.items) {
      console.log(`Updating stock for product ${item.product._id}: reducing by ${item.quantity}`);
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity }
      });
    }

    // Clear cart
    console.log('Clearing cart...');
    cart.items = [];
    await cart.save();
    
    console.log('Saving order...');
    await order.save();

    // Populate order details before sending response
    await order.populate('items.product', 'name price image');

    console.log('Order created successfully:', order._id);
    res.status(201).json(order);
  } catch (err) {
    console.error('Error creating order:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all orders (admin only)
router.get('/all', [auth, admin], async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.product', 'name price image')
      .sort('-createdAt');
    res.json(orders);
  } catch (err) {
    console.error('Error fetching all orders:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update order status (admin only)
router.put('/:id/status', [auth, admin], async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    await order.save();
    
    res.json(order);
  } catch (err) {
    console.error('Error updating order status:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 