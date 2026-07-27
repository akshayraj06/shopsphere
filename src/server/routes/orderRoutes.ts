import express from 'express';
import { dbService } from '../services/dbService';
import { protect, AuthRequest } from '../middleware/auth';

const router = express.Router();

// @route   GET /api/orders
// @desc    Get current user's orders
router.get('/', protect, async (req: AuthRequest, res) => {
  try {
    const orders = await dbService.getOrders(req.user._id.toString());
    res.status(200).json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   POST /api/orders/create
// @desc    Create a new order
router.post('/create', protect, async (req: AuthRequest, res): Promise<any> => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No items in order' });
    }

    if (!shippingAddress || !shippingAddress.name || !shippingAddress.address || !shippingAddress.city || !shippingAddress.postalCode || !shippingAddress.phone) {
      return res.status(400).json({ message: 'Please provide all shipping address details' });
    }

    // Verify stock availability and calculate total price
    let totalAmount = 0;
    for (const item of items) {
      const dbProd = await dbService.findProductById(item.product._id);
      if (!dbProd) {
        return res.status(404).json({ message: `Product ${item.product.name} not found` });
      }

      if (dbProd.stock < item.quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock for product ${dbProd.name}. Available: ${dbProd.stock}, Requested: ${item.quantity}` 
        });
      }

      totalAmount += dbProd.price * item.quantity;
    }

    // Add shipping cost or taxes if applicable (let's keep it simple and clean, free shipping)
    const orderData = {
      userId: req.user._id.toString(),
      items,
      shippingAddress,
      paymentMethod: paymentMethod || 'Cash on Delivery',
      paymentStatus: paymentMethod === 'Simulated Card' ? 'Paid' : 'Pending',
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      status: 'Pending',
    };

    const newOrder = await dbService.createOrder(orderData);

    // Clear user's cart on order success
    await dbService.saveCart(req.user._id.toString(), []);

    res.status(201).json(newOrder);
  } catch (error: any) {
    console.error('Create Order Error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

export default router;
