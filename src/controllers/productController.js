// src/controllers/productController.js
const Product = require('../models/productModel');
const { AppError, catchAsync } = require('../utils/helpers');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = catchAsync(async (req, res) => {
  const { 
    category, 
    minPrice, 
    maxPrice, 
    inStock, 
    search,
    sort = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 10
  } = req.query;

  // Build filter object
  const filter = { isActive: true };
  
  if (category) filter.category = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = parseFloat(minPrice);
    if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
  }
  if (inStock === 'true') filter.quantity = { $gt: 0 };
  if (search) {
    filter.$text = { $search: search };
  }

  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  // Sorting
  const sortOrder = order === 'asc' ? 1 : -1;
  const sortObj = { [sort]: sortOrder };

  // Execute query
  const products = await Product.find(filter)
    .sort(sortObj)
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Product.countDocuments(filter);

  res.status(200).json({
    success: true,
    count: products.length,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
    data: products
  });
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
const getProduct = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id);
  
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.status(200).json({
    success: true,
    data: product
  });
});

// @desc    Create a product
// @route   POST /api/products
// @access  Public
const createProduct = catchAsync(async (req, res) => {
  const product = await Product.create(req.body);
  
  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product
  });
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Public
const updateProduct = catchAsync(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  );

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: product
  });
});

// @desc    Delete a product (soft delete)
// @route   DELETE /api/products/:id
// @access  Public
const deleteProduct = catchAsync(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
    data: product
  });
});

// @desc    Get products by category
// @route   GET /api/products/category/:category
// @access  Public
const getProductsByCategory = catchAsync(async (req, res) => {
  const products = await Product.find({ 
    category: req.params.category,
    isActive: true 
  });

  res.status(200).json({
    success: true,
    count: products.length,
    data: products
  });
});

// @desc    Get low stock products
// @route   GET /api/products/low-stock
// @access  Public
const getLowStockProducts = catchAsync(async (req, res) => {
  const threshold = parseInt(req.query.threshold) || 10;
  const products = await Product.findLowStock(threshold);

  res.status(200).json({
    success: true,
    count: products.length,
    data: products
  });
});

// @desc    Update product quantity
// @route   PATCH /api/products/:id/quantity
// @access  Public
const updateQuantity = catchAsync(async (req, res) => {
  const { quantity } = req.body;
  
  if (quantity === undefined || quantity === null) {
    throw new AppError('Quantity is required', 400);
  }

  const product = await Product.findById(req.params.id);
  
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  product.quantity = quantity;
  product.updatedAt = Date.now();
  await product.save();

  res.status(200).json({
    success: true,
    message: 'Quantity updated successfully',
    data: product
  });
});

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByCategory,
  getLowStockProducts,
  updateQuantity
};