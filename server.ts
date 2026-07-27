import express from 'express';
import path from 'path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { connectDB } from './src/server/config/db';
import authRoutes from './src/server/routes/authRoutes';
import productRoutes from './src/server/routes/productRoutes';
import cartRoutes from './src/server/routes/cartRoutes';
import orderRoutes from './src/server/routes/orderRoutes';
import adminRoutes from './src/server/routes/adminRoutes';

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // 1. Database Connection (Resilient, falls back to JSON DB on failure/absence)
  const dbStatus = await connectDB();

  // 2. Global Middlewares
  app.use(cors({
    origin: true, // Allow AI Studio iframe and Dev URL
    credentials: true,
  }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  // 3. API Routes Header Logs
  app.use('/api', (req, res, next) => {
    // Elegant server activity log
    console.log(`📡 [API Call] ${req.method} ${req.originalUrl}`);
    next();
  });

  // 4. API Endpoints Check
  app.get('/api/health', (req, res) => {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      databaseMode: dbStatus.isMock ? 'Mock (Local Persistence)' : 'Atlas (Mongoose Connection)',
      uptime: process.uptime(),
    });
  });

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/admin', adminRoutes);

  // 5. Integrate Vite Dev Server Middleware or Production Static Server
  if (process.env.NODE_ENV !== 'production') {
    console.log('⚡ Starting Vite in Middleware Mode (Development)...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    
    // Serve Vite in development
    app.use(vite.middlewares);
  } else {
    console.log('📦 Serving compiled static distribution (Production)...');
    const distPath = path.join(process.cwd(), 'dist');
    
    // Serve static files from compiled dist
    app.use(express.static(distPath));
    
    // Direct all remaining requests to React index.html (SPA Fallback)
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // 6. Listener Bind (Must use 0.0.0.0 and port 3000)
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`==================================================`);
    console.log(`🚀 ShopSphere Server running at http://localhost:${PORT}`);
    console.log(`==================================================`);
  });
}

startServer().catch((error) => {
  console.error('❌ Critical Server Initialization Failure:', error);
});
