import mongoose from 'mongoose';
import { User } from '../models/User';
import { Product } from '../models/Product';
import { Order } from '../models/Order';
import { mockDb } from './mockDbService';

// Helper to determine if we should use mock database
function isMockMode(): boolean {
  return mongoose.connection.readyState !== 1;
}

export const dbService = {
  // ==================== USER OPERATIONS ====================
  async findUserByEmail(email: string) {
    if (isMockMode()) {
      const users = mockDb.getCollection('users');
      return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    } else {
      return await User.findOne({ email });
    }
  },

  async findUserById(id: string) {
    if (isMockMode()) {
      const users = mockDb.getCollection('users');
      return users.find((u) => u._id === id);
    } else {
      return await User.findById(id);
    }
  },

  async createUser(userData: any) {
    if (isMockMode()) {
      const users = mockDb.getCollection('users');
      const newUser = {
        _id: userData._id || mockDb.generateId(),
        ...userData,
        createdAt: new Date().toISOString(),
      };
      users.push(newUser);
      mockDb.saveCollection('users', users);
      return newUser;
    } else {
      const user = new User(userData);
      return await user.save();
    }
  },

  // ==================== PRODUCT OPERATIONS ====================
  async getProducts() {
    if (isMockMode()) {
      return mockDb.getCollection('products');
    } else {
      return await Product.find({}).sort({ createdAt: -1 });
    }
  },

  async findProductById(id: string) {
    if (isMockMode()) {
      const products = mockDb.getCollection('products');
      return products.find((p) => p._id === id);
    } else {
      return await Product.findById(id);
    }
  },

  async createProduct(productData: any) {
    if (isMockMode()) {
      const products = mockDb.getCollection('products');
      const newProduct = {
        _id: productData._id || mockDb.generateId(),
        ratings: 0,
        reviews: [],
        ...productData,
        createdAt: new Date().toISOString(),
      };
      products.push(newProduct);
      mockDb.saveCollection('products', products);
      return newProduct;
    } else {
      const product = new Product(productData);
      return await product.save();
    }
  },

  async updateProduct(id: string, productData: any) {
    if (isMockMode()) {
      const products = mockDb.getCollection('products');
      const index = products.findIndex((p) => p._id === id);
      if (index !== -1) {
        products[index] = { ...products[index], ...productData };
        mockDb.saveCollection('products', products);
        return products[index];
      }
      return null;
    } else {
      return await Product.findByIdAndUpdate(id, productData, { new: true });
    }
  },

  async deleteProduct(id: string) {
    if (isMockMode()) {
      const products = mockDb.getCollection('products');
      const filtered = products.filter((p) => p._id !== id);
      mockDb.saveCollection('products', filtered);
      return { success: true };
    } else {
      await Product.findByIdAndDelete(id);
      return { success: true };
    }
  },

  async addProductReview(id: string, review: any) {
    if (isMockMode()) {
      const products = mockDb.getCollection('products');
      const index = products.findIndex((p) => p._id === id);
      if (index !== -1) {
        const product = products[index];
        product.reviews = product.reviews || [];
        product.reviews.push({
          ...review,
          date: new Date().toISOString(),
        });
        // Recalculate average rating
        const totalRating = product.reviews.reduce((sum: number, r: any) => sum + r.rating, 0);
        product.ratings = parseFloat((totalRating / product.reviews.length).toFixed(1));
        products[index] = product;
        mockDb.saveCollection('products', products);
        return product;
      }
      return null;
    } else {
      const product = await Product.findById(id);
      if (product) {
        product.reviews.push(review);
        const totalRating = product.reviews.reduce((sum: number, r: any) => sum + r.rating, 0);
        product.ratings = parseFloat((totalRating / product.reviews.length).toFixed(1));
        return await product.save();
      }
      return null;
    }
  },

  // ==================== CART OPERATIONS ====================
  async getCart(userId: string) {
    const db = mockDb.read();
    db.carts = db.carts || {};
    return db.carts[userId] || [];
  },

  async saveCart(userId: string, cartItems: any[]) {
    const db = mockDb.read();
    db.carts = db.carts || {};
    db.carts[userId] = cartItems;
    mockDb.write(db);
    return cartItems;
  },

  // ==================== WISHLIST OPERATIONS ====================
  async getWishlist(userId: string) {
    const db = mockDb.read();
    db.wishlists = db.wishlists || {};
    return db.wishlists[userId] || [];
  },

  async toggleWishlist(userId: string, productId: string) {
    const db = mockDb.read();
    db.wishlists = db.wishlists || {};
    let list = db.wishlists[userId] || [];
    const index = list.indexOf(productId);
    if (index !== -1) {
      list.splice(index, 1);
    } else {
      list.push(productId);
    }
    db.wishlists[userId] = list;
    mockDb.write(db);
    return list;
  },

  // ==================== ORDER OPERATIONS ====================
  async getOrders(userId?: string) {
    if (isMockMode()) {
      const orders = mockDb.getCollection('orders');
      if (userId) {
        return orders.filter((o) => o.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
      return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      const query = userId ? { userId } : {};
      return await Order.find(query).sort({ createdAt: -1 });
    }
  },

  async createOrder(orderData: any) {
    // Subtract stock from products
    const items = orderData.items;
    for (const item of items) {
      const prodId = item.product._id;
      const product = await this.findProductById(prodId);
      if (product) {
        const newStock = Math.max(0, product.stock - item.quantity);
        await this.updateProduct(prodId, { stock: newStock });
      }
    }

    if (isMockMode()) {
      const orders = mockDb.getCollection('orders');
      const newOrder = {
        _id: 'ord-' + mockDb.generateId(),
        ...orderData,
        createdAt: new Date().toISOString(),
      };
      orders.push(newOrder);
      mockDb.saveCollection('orders', orders);
      return newOrder;
    } else {
      const order = new Order(orderData);
      return await order.save();
    }
  },

  async updateOrderStatus(orderId: string, status: string) {
    if (isMockMode()) {
      const orders = mockDb.getCollection('orders');
      const index = orders.findIndex((o) => o._id === orderId);
      if (index !== -1) {
        orders[index].status = status;
        mockDb.saveCollection('orders', orders);
        return orders[index];
      }
      return null;
    } else {
      return await Order.findByIdAndUpdate(orderId, { status }, { new: true });
    }
  },

  async getAdminStats() {
    const products = await this.getProducts();
    const orders = await this.getOrders();
    
    let usersCount = 0;
    if (isMockMode()) {
      usersCount = mockDb.getCollection('users').length;
    } else {
      usersCount = await User.countDocuments({});
    }

    const totalSales = orders.reduce((sum: number, o: any) => sum + o.totalAmount, 0);

    return {
      totalSales,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalUsers: usersCount,
      recentOrders: orders.slice(0, 5),
    };
  }
};
