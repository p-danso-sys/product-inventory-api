// src/middleware/validation.js
const Joi = require('joi');

// Product validation schema
const productSchema = Joi.object({
  name: Joi.string()
    .required()
    .min(3)
    .max(100)
    .messages({
      'string.empty': 'Product name is required',
      'string.min': 'Name must be at least 3 characters',
      'string.max': 'Name cannot exceed 100 characters'
    }),
  
  description: Joi.string()
    .max(500)
    .allow('')
    .messages({
      'string.max': 'Description cannot exceed 500 characters'
    }),
  
  price: Joi.number()
    .required()
    .min(0)
    .messages({
      'number.base': 'Price must be a number',
      'number.min': 'Price must be greater than or equal to 0',
      'any.required': 'Price is required'
    }),
  
  quantity: Joi.number()
    .required()
    .min(0)
    .integer()
    .messages({
      'number.base': 'Quantity must be a number',
      'number.min': 'Quantity must be greater than or equal to 0',
      'number.integer': 'Quantity must be an integer',
      'any.required': 'Quantity is required'
    }),
  
  category: Joi.string()
    .valid('Electronics', 'Clothing', 'Books', 'Food', 'Furniture', 'Other')
    .default('Other')
    .messages({
      'any.only': 'Category must be one of: Electronics, Clothing, Books, Food, Furniture, Other'
    })
});

// Update product validation (partial)
const updateProductSchema = Joi.object({
  name: Joi.string()
    .min(3)
    .max(100)
    .messages({
      'string.min': 'Name must be at least 3 characters',
      'string.max': 'Name cannot exceed 100 characters'
    }),
  
  description: Joi.string()
    .max(500)
    .allow('')
    .messages({
      'string.max': 'Description cannot exceed 500 characters'
    }),
  
  price: Joi.number()
    .min(0)
    .messages({
      'number.base': 'Price must be a number',
      'number.min': 'Price must be greater than or equal to 0'
    }),
  
  quantity: Joi.number()
    .min(0)
    .integer()
    .messages({
      'number.base': 'Quantity must be a number',
      'number.min': 'Quantity must be greater than or equal to 0',
      'number.integer': 'Quantity must be an integer'
    }),
  
  category: Joi.string()
    .valid('Electronics', 'Clothing', 'Books', 'Food', 'Furniture', 'Other')
    .messages({
      'any.only': 'Category must be one of: Electronics, Clothing, Books, Food, Furniture, Other'
    })
});

// Validate product creation
const validateProduct = (req, res, next) => {
  const { error } = productSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path[0],
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }
  
  next();
};

// Validate product update
const validateUpdateProduct = (req, res, next) => {
  const { error } = updateProductSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path[0],
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }
  
  next();
};

module.exports = {
  validateProduct,
  validateUpdateProduct
};