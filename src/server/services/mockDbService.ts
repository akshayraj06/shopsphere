import fs from 'fs';
import path from 'path';

// Define DB path
const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

// Ensure data folder and file exist
function initMockDb() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initialData = {
      users: [
        {
          _id: "admin-user-id",
          name: "Admin User",
          email: "admin@shopsphere.com",
          // Password is: admin123 (hashed using bcrypt elsewhere, but in mock mode we can handle it)
          password: "$2a$10$7R6v74B9rZ2qT4M3hE7I/OC3fQ/fA9FhG.oN883L/l7zW6lPzLw2q", // bcrypt hash of 'admin123'
          role: "admin",
          createdAt: new Date().toISOString()
        },
        {
          _id: "user-user-id",
          name: "John Doe",
          email: "john@example.com",
          password: "$2a$10$7R6v74B9rZ2qT4M3hE7I/OC3fQ/fA9FhG.oN883L/l7zW6lPzLw2q", // bcrypt hash of 'admin123'
          role: "user",
          createdAt: new Date().toISOString()
        }
      ],
      categories: [
        { _id: "cat1", name: "Electronics", slug: "electronics", description: "Gadgets and tech" },
        { _id: "cat2", name: "Fashion", slug: "fashion", description: "Trending apparel and style" },
        { _id: "cat3", name: "Home Living", slug: "home-living", description: "Modern furniture and kitchenware" },
        { _id: "cat4", name: "Accessories", slug: "accessories", description: "Bags, watches and jewelry" }
      ],
      products: [
        {
          _id: "prod1",
          name: "AeroSound Max Headphones",
          description: "Premium hybrid active noise-cancelling over-ear headphones with high-fidelity spatial audio and 40-hour battery life. Designed with memory foam cups and brushed metal accents.",
          price: 299.99,
          category: "Electronics",
          images: [
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1583394838336-acd977736f90?q=80&w=600&auto=format&fit=crop"
          ],
          stock: 15,
          ratings: 4.8,
          reviews: [
            { user: "John Doe", rating: 5, comment: "Absolutely incredible sound and visual aesthetics! Feels so premium.", date: new Date().toISOString() }
          ],
          createdAt: new Date().toISOString()
        },
        {
          _id: "prod2",
          name: "Minimalist Chrono Watch",
          description: "A premium Japanese-quartz hybrid watch with a slim stainless-steel casing, scratch-resistant sapphire glass, and a fine Italian leather strap. Water resistant up to 50 meters.",
          price: 189.00,
          category: "Accessories",
          images: [
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop"
          ],
          stock: 8,
          ratings: 4.6,
          reviews: [],
          createdAt: new Date().toISOString()
        },
        {
          _id: "prod3",
          name: "Urban Explorer Backpack",
          description: "Waterproof canvas utility backpack featuring a padded laptop compartment, secure anti-theft secret pockets, and an ergonomic cooling back mesh layout. Perfect for everyday commuting.",
          price: 85.00,
          category: "Fashion",
          images: [
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=600&auto=format&fit=crop"
          ],
          stock: 25,
          ratings: 4.5,
          reviews: [],
          createdAt: new Date().toISOString()
        },
        {
          _id: "prod4",
          name: "Nordic Glass Water Carafe",
          description: "Artisanal hand-blown borosilicate glass carafe with an elegant geometric solid oak stopper lid. Perfect for infusing water, tea, or serving beverages in a modern home setup.",
          price: 42.50,
          category: "Home Living",
          images: [
            "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=600&auto=format&fit=crop"
          ],
          stock: 30,
          ratings: 4.7,
          reviews: [],
          createdAt: new Date().toISOString()
        }
      ],
      carts: {},
      wishlists: {},
      orders: []
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

// Ensure the db is initialized
initMockDb();

/**
 * Robust JSON-based local database persistence service
 * to act as a fallback in development and preview modes.
 */
export const mockDb = {
  read() {
    initMockDb();
    try {
      const data = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(data);
    } catch (e) {
      console.error("Error reading JSON database:", e);
      return {};
    }
  },

  write(data: any) {
    initMockDb();
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error("Error writing JSON database:", e);
    }
  },

  // Helper collection operations
  getCollection(name: string): any[] {
    const db = this.read();
    return db[name] || [];
  },

  saveCollection(name: string, data: any[]) {
    const db = this.read();
    db[name] = data;
    this.write(db);
  },

  generateId(): string {
    return Math.random().toString(36).substring(2, 9);
  }
};
