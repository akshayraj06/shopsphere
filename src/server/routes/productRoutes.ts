import express from 'express';
import { dbService } from '../services/dbService';
import { protect, AuthRequest } from '../middleware/auth';

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products with filters
router.get('/', async (req, res): Promise<any> => {
  try {
    const { category, search, minPrice, maxPrice, sort } = req.query;
    let products = await dbService.getProducts();

    // 1. Category filter
    if (category && category !== 'all') {
      products = products.filter(
        (p) => p.category.toLowerCase() === (category as string).toLowerCase()
      );
    }

    // 2. Search query filter
    if (search) {
      const q = (search as string).toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    // 3. Price boundary filter
    if (minPrice) {
      products = products.filter((p) => p.price >= parseFloat(minPrice as string));
    }
    if (maxPrice) {
      products = products.filter((p) => p.price <= parseFloat(maxPrice as string));
    }

    // 4. Sorting logic
    if (sort) {
      if (sort === 'price-low') {
        products.sort((a, b) => a.price - b.price);
      } else if (sort === 'price-high') {
        products.sort((a, b) => b.price - a.price);
      } else if (sort === 'ratings') {
        products.sort((a, b) => b.ratings - a.ratings);
      }
    }

    res.status(200).json(products);
  } catch (error: any) {
    console.error('Get Products Error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   GET /api/products/:id
// @desc    Get a single product
router.get('/:id', async (req, res): Promise<any> => {
  try {
    const product = await dbService.findProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(200).json(product);
  } catch (error: any) {
    console.error('Get Product By ID Error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   POST /api/products/:id/review
// @desc    Create a product review
router.post('/:id/review', protect, async (req: AuthRequest, res): Promise<any> => {
  try {
    const { rating, comment } = req.body;

    if (!rating || !comment) {
      return res.status(400).json({ message: 'Rating and comment are required' });
    }

    const product = await dbService.findProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if user already reviewed this product
    const alreadyReviewed = product.reviews?.find(
      (r: any) => r.user.toLowerCase() === req.user.name.toLowerCase()
    );

    if (alreadyReviewed) {
      return res.status(400).json({ message: 'Product already reviewed by you' });
    }

    const review = {
      user: req.user.name,
      rating: Number(rating),
      comment,
      date: new Date().toISOString(),
    };

    const updatedProduct = await dbService.addProductReview(req.params.id, review);
    if (!updatedProduct) {
      return res.status(400).json({ message: 'Failed to submit review' });
    }

    res.status(201).json({ message: 'Review added', product: updatedProduct });
  } catch (error: any) {
    console.error('Add Review Error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

export default router;
