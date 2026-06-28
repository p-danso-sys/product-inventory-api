// tests/product.test.js
const request = require('supertest');
const app = require('../server');
const Product = require('../src/models/productModel');
const mongoose = require('mongoose');

// Connect to test database before tests
beforeAll(async () => {
  const testDB = process.env.MONGODB_URI || 'mongodb://localhost:27017/test_inventory';
  await mongoose.connect(testDB);
});

// Clear database after each test
afterEach(async () => {
  await Product.deleteMany({});
});

// Disconnect after all tests
afterAll(async () => {
  await mongoose.connection.close();
});

describe('Product API Tests', () => {
  const sampleProduct = {
    name: 'Test Product',
    description: 'This is a test product',
    price: 99.99,
    quantity: 10,
    category: 'Electronics'
  };

  describe('POST /api/products', () => {
    test('should create a new product', async () => {
      const response = await request(app)
        .post('/api/products')
        .send(sampleProduct)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(sampleProduct.name);
      expect(response.body.data.price).toBe(sampleProduct.price);
      expect(response.body.data.quantity).toBe(sampleProduct.quantity);
    });

    test('should return 400 if validation fails', async () => {
      const invalidProduct = { name: 'Test' }; // Missing required fields
      
      const response = await request(app)
        .post('/api/products')
        .send(invalidProduct)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });

  describe('GET /api/products', () => {
    test('should return all products', async () => {
      // Create test products
      await Product.create(sampleProduct);
      await Product.create({ ...sampleProduct, name: 'Another Product' });

      const response = await request(app)
        .get('/api/products')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.total).toBe(2);
    });

    test('should filter products by category', async () => {
      await Product.create(sampleProduct);
      await Product.create({ 
        ...sampleProduct, 
        name: 'Book', 
        category: 'Books' 
      });

      const response = await request(app)
        .get('/api/products?category=Books')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].category).toBe('Books');
    });
  });

  describe('GET /api/products/:id', () => {
    test('should return a single product', async () => {
      const product = await Product.create(sampleProduct);
      
      const response = await request(app)
        .get(`/api/products/${product._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(sampleProduct.name);
    });

    test('should return 404 for non-existent product', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/api/products/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Product not found');
    });
  });

  describe('PUT /api/products/:id', () => {
    test('should update a product', async () => {
      const product = await Product.create(sampleProduct);
      const updateData = { 
        name: 'Updated Product', 
        price: 149.99 
      };

      const response = await request(app)
        .put(`/api/products/${product._id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(updateData.name);
      expect(response.body.data.price).toBe(updateData.price);
    });
  });

  describe('DELETE /api/products/:id', () => {
    test('should soft delete a product', async () => {
      const product = await Product.create(sampleProduct);
      
      const response = await request(app)
        .delete(`/api/products/${product._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      
      // Verify product is inactive
      const deletedProduct = await Product.findById(product._id);
      expect(deletedProduct.isActive).toBe(false);
    });
  });

  describe('GET /api/products/category/:category', () => {
    test('should return products by category', async () => {
      await Product.create(sampleProduct);
      await Product.create({ 
        ...sampleProduct, 
        name: 'Book', 
        category: 'Books' 
      });

      const response = await request(app)
        .get('/api/products/category/Electronics')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].category).toBe('Electronics');
    });
  });

  describe('GET /api/products/low-stock', () => {
    test('should return low stock products', async () => {
      await Product.create(sampleProduct);
      await Product.create({ 
        ...sampleProduct, 
        name: 'Low Stock Item',
        quantity: 5 
      });

      const response = await request(app)
        .get('/api/products/low-stock?threshold=10')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].quantity).toBeLessThanOrEqual(10);
    });
  });

  describe('PATCH /api/products/:id/quantity', () => {
    test('should update product quantity', async () => {
      const product = await Product.create(sampleProduct);
      
      const response = await request(app)
        .patch(`/api/products/${product._id}/quantity`)
        .send({ quantity: 25 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.quantity).toBe(25);
    });
  });
});