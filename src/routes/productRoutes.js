// src/routes/productRoutes.js
const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByCategory,
  getLowStockProducts,
  updateQuantity
} = require('../controllers/productController');
const { validateProduct, validateUpdateProduct } = require('../middleware/validation');

// Routes
router.route('/')
  .get(getProducts)
  .post(validateProduct, createProduct);

router.route('/:id')
  .get(getProduct)
  .put(validateUpdateProduct, updateProduct)
  .delete(deleteProduct);

// Additional routes
router.get('/category/:category', getProductsByCategory);
router.get('/low-stock', getLowStockProducts);
router.patch('/:id/quantity', updateQuantity);

module.exports = router;