# 🌌 ShopSphere 

> **A premium, high-fidelity e-commerce experience redefining the way you shop online.**

![ShopSphere Banner](https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80)

ShopSphere is a full-stack, state-of-the-art e-commerce platform built to seamlessly blend aesthetic superiority with robust engineering. With dynamic multi-currency support, a gorgeous glassmorphism UI, and lightning-fast performance, ShopSphere bridges the gap between quality products and seamless digital experiences.

---

## ✨ Key Features

- **Premium Interface:** A completely bespoke, hand-crafted UI featuring advanced CSS grid layouts, volumetric glassmorphism (`backdrop-blur`), ambient radial gradients, and subtle micro-animations.
- **Dynamic Themes:** Flawless transitions between an elegant **Crisp Light Mode** and a luxurious **OLED Midnight & Neon Dark Mode**.
- **Multi-Currency Engine:** Real-time conversion across 7 global currencies (USD, EUR, INR, GBP, JPY, AUD, CAD) synchronized perfectly across the storefront and checkout.
- **Resilient Backend:** Powered by Node.js/Express with intelligent fallback to a local JSON database if a MongoDB connection isn't present—ensuring zero downtime during development.
- **Robust State Management:** Context-driven state architecture handling complex cart logic, user authentication, and wishlists effortlessly.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 19 + Vite 6
- **Styling:** Tailwind CSS v4 (Custom configured for semantic variables)
- **Routing:** React Router v7
- **Icons:** Lucide React

### Backend
- **Server:** Node.js + Express
- **Database:** MongoDB (via Mongoose) with Local Mock fallback
- **Auth:** JWT (JSON Web Tokens) + bcryptjs
- **Build Tooling:** esbuild

---

## 🚀 Quick Start (Local Development)

To run ShopSphere on your local machine, follow these steps:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/akshayraj06/shopsphere.git
   cd shopsphere
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   Rename `.env.example` to `.env` and provide your MongoDB connection string (optional; falls back to local data).
   ```env
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_super_secret_key
   ```

4. **Start the Development Server:**
   ```bash
   npm run dev
   ```

5. **Build for Production:**
   ```bash
   npm run build
   npm run start
   ```

---

## 📸 Sneak Peek

### Midnight & Neon Theme
The dark mode features an OLED-style midnight blue/deep purple backdrop (`#0a0b16`), accented with bright Neon Cyan gradients for unparalleled premium aesthetics.

### Split Dashboard Architecture
Navigate instantly between the **Home** dashboard (featuring promotional banners and trust badges) and the dedicated **Shop** interface strictly optimized for browsing products without distractions.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/akshayraj06/shopsphere/issues).

Developed with passion to showcase the future of e-commerce web applications.
