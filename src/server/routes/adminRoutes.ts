import express from 'express';
import { dbService } from '../services/dbService';
import { protect, adminOnly, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Apply auth protection & admin guard to all routes below
router.use(protect);
router.use(adminOnly);

// @route   GET /api/admin/dashboard
// @desc    Get dashboard metrics & recent orders
router.get('/dashboard', async (req: AuthRequest, res) => {
  try {
    const stats = await dbService.getAdminStats();
    res.status(200).json(stats);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   POST /api/admin/products
// @desc    Create a new product catalog item
router.post('/products', async (req: AuthRequest, res): Promise<any> => {
  try {
    const { name, description, price, category, images, stock } = req.body;

    if (!name || !description || price === undefined || !category || stock === undefined) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const newProduct = await dbService.createProduct({
      name,
      description,
      price: Number(price),
      category,
      images: images && images.length > 0 ? images : ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop"],
      stock: Number(stock),
    });

    res.status(201).json(newProduct);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   PUT /api/admin/products/:id
// @desc    Update product details
router.put('/products/:id', async (req: AuthRequest, res): Promise<any> => {
  try {
    const updated = await dbService.updateProduct(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(200).json(updated);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   DELETE /api/admin/products/:id
// @desc    Delete a product item from catalog
router.delete('/products/:id', async (req: AuthRequest, res) => {
  try {
    const result = await dbService.deleteProduct(req.params.id);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   PUT /api/admin/orders/:id/status
// @desc    Update order status (Pending -> Shipped -> Delivered)
router.put('/orders/:id/status', async (req: AuthRequest, res): Promise<any> => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const updated = await dbService.updateOrderStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.status(200).json(updated);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

export default router;
