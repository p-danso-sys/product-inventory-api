# Product Inventory API

> A RESTful API for managing product inventory with full CRUD operations

## 🚀 Features

- ✅ **Complete CRUD Operations** - Create, Read, Update, Delete products
- 📦 **Product Management** - Add, list, update, and remove products
- 🔍 **Advanced Filtering** - Filter by category, price range, stock status
- 📊 **Pagination & Sorting** - Efficient data retrieval
- 🛡️ **Input Validation** - Data validation using Joi
- 🏷️ **Category Support** - Electronics, Clothing, Books, Food, Furniture, Other
- 📉 **Low Stock Alert** - Get products with low inventory
- 🧪 **Comprehensive Testing** - Unit and integration tests

## 🛠️ Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM library
- **Joi** - Data validation
- **Jest** - Testing framework

## 📋 API Endpoints

### Product Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Get all products (with filters) |
| GET | `/api/products/:id` | Get single product |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |
| GET | `/api/products/category/:category` | Get products by category |
| GET | `/api/products/low-stock` | Get low stock products |
| PATCH | `/api/products/:id/quantity` | Update quantity |

### Query Parameters for GET /api/products

- `category` - Filter by category
- `minPrice` - Minimum price filter
- `maxPrice` - Maximum price filter
- `inStock` - Filter products in stock
- `search` - Search by name/description
- `sort` - Sort field (name, price, quantity, createdAt)
- `order` - Sort order (asc/desc)
- `page` - Page number
- `limit` - Items per page

## 📦 Installation

1. **Clone the repository**
```bash
git clone https://github.com/p-danso-sys/product-inventory-api.git
cd product-inventory-api