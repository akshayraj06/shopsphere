import express from 'express';
import { dbService } from '../services/dbService';
import { protect, AuthRequest } from '../middleware/auth';

const router = express.Router();

// ==================== CART ROUTES ====================

// @route   GET /api/cart
// @desc    Get user's cart
router.get('/', protect, async (req: AuthRequest, res) => {
  try {
    const cart = await dbService.getCart(req.user._id.toString());
    res.status(200).json(cart);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   POST /api/cart/add
// @desc    Add item to cart or update quantity
router.post('/add', protect, async (req: AuthRequest, res): Promise<any> => {
  try {
    const { productId, quantity } = req.body;
    if (!productId || quantity === undefined) {
      return res.status(400).json({ message: 'Product ID and quantity are required' });
    }

    const product = await dbService.findProductById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    let cart = await dbService.getCart(req.user._id.toString());
    const existingIndex = cart.findIndex((item: any) => item.product._id === productId);

    if (existingIndex !== -1) {
      cart[existingIndex].quantity = quantity;
      // Remove item if quantity becomes <= 0
      if (cart[existingIndex].quantity <= 0) {
        cart.splice(existingIndex, 1);
      }
    } else if (quantity > 0) {
      cart.push({ product, quantity });
    }

    await dbService.saveCart(req.user._id.toString(), cart);
    res.status(200).json(cart);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   POST /api/cart/remove
// @desc    Remove item from cart
router.post('/remove', protect, async (req: AuthRequest, res): Promise<any> => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    let cart = await dbService.getCart(req.user._id.toString());
    cart = cart.filter((item: any) => item.product._id !== productId);

    await dbService.saveCart(req.user._id.toString(), cart);
    res.status(200).json(cart);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   POST /api/cart/clear
// @desc    Clear user's cart
router.post('/clear', protect, async (req: AuthRequest, res) => {
  try {
    await dbService.saveCart(req.user._id.toString(), []);
    res.status(200).json([]);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// ==================== WISHLIST ROUTES ====================

// @route   GET /api/cart/wishlist
// @desc    Get user's wishlist product IDs
router.get('/wishlist', protect, async (req: AuthRequest, res) => {
  try {
    const wishlist = await dbService.getWishlist(req.user._id.toString());
    res.status(200).json(wishlist);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   POST /api/cart/wishlist/toggle
// @desc    Toggle item in wishlist
router.post('/wishlist/toggle', protect, async (req: AuthRequest, res): Promise<any> => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    const wishlist = await dbService.toggleWishlist(req.user._id.toString(), productId);
    res.status(200).json(wishlist);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

export default router;
