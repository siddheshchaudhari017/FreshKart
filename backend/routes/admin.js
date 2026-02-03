const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

// Dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalRevenue = await Order.aggregate([
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);

    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'name email');

    res.json({
      stats: {
        totalProducts,
        totalOrders,
        totalUsers,
        totalRevenue: totalRevenue[0]?.total || 0
      },
      recentOrders
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats', message: error.message });
  }
});

// Create product
router.post('/products', async (req, res) => {
  try {
    const { name, category, price, unit, stock, description, images } = req.body;

    if (!name || !category || !price || !unit || !description) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    const product = new Product({
      name,
      category,
      price: parseFloat(price),
      unit,
      stock: parseFloat(stock) || 0,
      description,
      images: images || [],
      isAvailable: parseFloat(stock) > 0
    });

    await product.save();

    res.status(201).json({ message: 'Product created successfully', product });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create product', message: error.message });
  }
});

// Update product
router.put('/products/:id', async (req, res) => {
  try {
    const { name, category, price, unit, stock, description, images, isAvailable } = req.body;

    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (name) product.name = name;
    if (category) product.category = category;
    if (price !== undefined) product.price = parseFloat(price);
    if (unit) product.unit = unit;
    if (stock !== undefined) {
      product.stock = parseFloat(stock);
      product.isAvailable = parseFloat(stock) > 0;
    }
    if (description) product.description = description;
    if (images) product.images = images;
    if (isAvailable !== undefined) product.isAvailable = isAvailable;

    await product.save();

    res.json({ message: 'Product updated successfully', product });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update product', message: error.message });
  }
});

// Delete product
router.delete('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete product', message: error.message });
  }
});

// Get all orders (admin view)
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('user', 'name email')
      .populate('items.product');
    
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders', message: error.message });
  }
});

// Update order status
router.put('/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    order.status = status;
    await order.save();

    res.json({ message: 'Order status updated successfully', order });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status', message: error.message });
  }
});

// Seed sample products (for initial setup)
router.post('/seed-products', async (req, res) => {
  try {
    const sampleProducts = [
      {
        name: 'Fresh Tomatoes',
        category: 'Vegetables',
        price: 40,
        unit: 'kg',
        stock: 50,
        description: 'Farm fresh red tomatoes, perfect for salads and cooking',
        images: ['data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%23ef4444" width="400" height="400"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="48" fill="white"%3ETomatoes%3C/text%3E%3C/svg%3E'],
        isAvailable: true
      },
      {
        name: 'Organic Spinach',
        category: 'Vegetables',
        price: 30,
        unit: 'kg',
        stock: 30,
        description: 'Fresh organic spinach leaves, rich in iron and vitamins',
        images: ['data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%2322c55e" width="400" height="400"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="48" fill="white"%3ESpinach%3C/text%3E%3C/svg%3E'],
        isAvailable: true
      },
      {
        name: 'Sweet Bananas',
        category: 'Fruits',
        price: 50,
        unit: 'kg',
        stock: 100,
        description: 'Naturally ripened yellow bananas, great source of energy',
        images: ['data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%23fbbf24" width="400" height="400"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="48" fill="white"%3EBananas%3C/text%3E%3C/svg%3E'],
        isAvailable: true
      },
      {
        name: 'Fresh Milk',
        category: 'Dairy',
        price: 60,
        unit: 'liter',
        stock: 40,
        description: 'Pure full cream milk from healthy cows',
        images: ['data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%23e0e0e0" width="400" height="400"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="48" fill="%23333"%3EMilk%3C/text%3E%3C/svg%3E'],
        isAvailable: true
      },
      {
        name: 'Basmati Rice',
        category: 'Grains',
        price: 120,
        unit: 'kg',
        stock: 200,
        description: 'Premium quality aged basmati rice',
        images: ['data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%23f5f5dc" width="400" height="400"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="48" fill="%23333"%3ERice%3C/text%3E%3C/svg%3E'],
        isAvailable: true
      },
      {
        name: 'Red Apples',
        category: 'Fruits',
        price: 150,
        unit: 'kg',
        stock: 60,
        description: 'Crispy and juicy red apples imported from Kashmir',
        images: ['data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%23dc2626" width="400" height="400"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="48" fill="white"%3EApples%3C/text%3E%3C/svg%3E'],
        isAvailable: true
      },
      {
        name: 'Fresh Carrots',
        category: 'Vegetables',
        price: 45,
        unit: 'kg',
        stock: 40,
        description: 'Crunchy orange carrots loaded with vitamin A',
        images: ['data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%23f97316" width="400" height="400"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="48" fill="white"%3ECarrots%3C/text%3E%3C/svg%3E'],
        isAvailable: true
      },
      {
        name: 'Green Capsicum',
        category: 'Vegetables',
        price: 60,
        unit: 'kg',
        stock: 25,
        description: 'Fresh bell peppers perfect for stir-fry and salads',
        images: ['data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%2316a34a" width="400" height="400"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="40" fill="white"%3ECapsicum%3C/text%3E%3C/svg%3E'],
        isAvailable: true
      }
    ];

    await Product.insertMany(sampleProducts);

    res.json({ message: 'Sample products seeded successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to seed products', message: error.message });
  }
});

module.exports = router;
