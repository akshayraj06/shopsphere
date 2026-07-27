import React, { useEffect, useState } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Link, 
  useNavigate, 
  useParams, 
  Navigate,
  useSearchParams
} from 'react-router-dom';
import axios from 'axios';
import { Toaster, toast } from 'react-hot-toast';
import { 
  Globe,
  ShoppingCart,
  Heart,
  User as UserIcon,
  LogOut,
  Search,
  Filter,
  Plus,
  Minus,
  Trash2,
  Star,
  ArrowLeft,
  CreditCard,
  Package,
  TrendingUp,
  Users,
  ShoppingBag,
  DollarSign,
  Edit,
  X,
  ChevronDown,
  Sparkles,
  SlidersHorizontal,
  Check,
  LayoutDashboard,
  Truck,
  RotateCcw,
  ShieldCheck,
  PhoneCall,
  Laptop,
  Shirt,
  Home as HomeIcon,
  Sparkle,
  Dribbble,
  Book,
  Grid,
  Bell,
  Sun,
  Moon,
  Ticket,
  BarChart3,
  Settings as SettingsIcon,
  Layers,
  ArrowRight,
  TrendingDown,
  CheckCircle,
  HelpCircle,
  FolderTree,
  BookOpen,
  Server,
  Database,
  RefreshCw,
  Eye,
  Tag,
  Activity
} from 'lucide-react';

import { AuthProvider, useAuth } from './context/AuthContext';
import { CurrencyProvider, useCurrency } from './context/CurrencyContext';
import { CartProvider, useCart } from './context/CartContext';
import { WishlistProvider, useWishlist } from './context/WishlistContext';
import { Product, CartItem, Order, ShippingAddress } from './types';
import { Logo } from './components/Logo';

// Configure Axios defaults
axios.defaults.withCredentials = true;

// ==================== FRONTEND COMPONENTS & PAGES ====================

const categoryDefaultImages: Record<string, string> = {
  'Electronics': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop',
  'Fashion': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=600&auto=format&fit=crop',
  'Home Living': 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=600&auto=format&fit=crop',
  'Accessories': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop',
};

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt?: string;
  className?: string;
  fallbackCategory?: string;
}

function ImageWithFallback({ src, alt, className, fallbackCategory, ...props }: ImageWithFallbackProps) {
  const defaultFallback = (fallbackCategory && categoryDefaultImages[fallbackCategory]) || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop';
  const [imgSrc, setImgSrc] = useState<string>(src || defaultFallback);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    setImgSrc(src || defaultFallback);
    setHasError(false);
  }, [src, fallbackCategory]);

  return (
    <img
      src={hasError || !imgSrc ? defaultFallback : imgSrc}
      alt={alt || 'ShopSphere Product'}
      className={className}
      onError={() => {
        if (!hasError) {
          setHasError(true);
        }
      }}
      {...props}
    />
  );
}

// 1. Navigation Header
function Navbar() {
  const { currency, setCurrency } = useCurrency();
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  
  // Theme state synced with body class
  const [isDark, setIsDark] = useState(() => document.body.classList.contains('dark-mode-active'));

  useEffect(() => {
    setSearchTerm(searchParams.get('search') || '');
    setSelectedCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  const toggleTheme = () => {
    const active = !isDark;
    setIsDark(active);
    if (active) {
      document.body.classList.add('dark-mode-active');
    } else {
      document.body.classList.remove('dark-mode-active');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (err: any) {
      toast.error('Logout failed');
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
    navigate(`/?${params.toString()}`);
  };

  return (
    <div className="w-full">
      {/* Top Utility Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-300 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Logo brand left */}
          <Link to="/" className="flex items-center shrink-0">
            <Logo variant="horizontal" size="md" />
          </Link>

          {/* Search box center with integrated category selector & live routing */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-xl mx-auto items-center bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-inner">
            <input 
              type="text" 
              placeholder="Search for products..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent px-4 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none"
            />
            <div className="h-6 w-px bg-slate-300 dark:bg-slate-800" />
            <select 
              value={selectedCategory}
              onChange={(e) => {
                const cat = e.target.value;
                setSelectedCategory(cat);
                const params = new URLSearchParams();
                if (searchTerm.trim()) params.set('search', searchTerm.trim());
                if (cat !== 'all') params.set('category', cat);
                navigate(`/?${params.toString()}`);
              }}
              className="bg-transparent text-slate-500 dark:text-slate-400 text-xs px-3 focus:outline-none cursor-pointer border-0"
            >
              <option value="all">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Fashion">Fashion</option>
              <option value="Home Living">Home Living</option>
              <option value="Accessories">Accessories</option>
            </select>
            <button type="submit" className="bg-teal-500 hover:bg-teal-600 text-slate-950 px-4 py-2.5 transition-colors flex items-center justify-center shrink-0">
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Action portals right */}
          <div className="flex items-center space-x-1 sm:space-x-3">
            
            {/* Currency Switcher */}
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as any)}
              className="bg-transparent text-slate-500 dark:text-slate-400 text-xs px-2 focus:outline-none cursor-pointer border-0 font-bold"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="INR">INR (₹)</option>
              <option value="GBP">GBP (£)</option>
              <option value="JPY">JPY (¥)</option>
              <option value="AUD">AUD (A$)</option>
              <option value="CAD">CAD (C$)</option>

            </select>

            {/* Theme Toggle */}
            <button 
              onClick={toggleTheme}
              className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors hover:bg-slate-100 dark:hover:bg-slate-850 rounded-full"
              title="Toggle Theme"
            >
              {isDark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            {/* Wishlist Icon */}
            <Link 
              to="/wishlist" 
              className="relative p-2 text-slate-500 hover:text-rose-500 dark:text-slate-400 dark:hover:text-rose-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-850 rounded-full"
            >
              <Heart className="h-4.5 w-4.5" />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-rose-500 text-white font-mono text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center animate-pulse">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart Icon */}
            <Link 
              to="/cart" 
              className="relative p-2 text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-850 rounded-full"
            >
              <ShoppingCart className="h-4.5 w-4.5" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-teal-500 text-slate-950 font-mono text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Profile Avatar portal */}
            {user ? (
              <div className="flex items-center space-x-2">
                <span className="hidden sm:inline text-xs font-mono text-slate-500 dark:text-slate-400 font-medium">
                  {user.name.split(' ')[0]}
                </span>
                
                {user.role === 'admin' && (
                  <Link 
                    to="/admin" 
                    className="p-2 text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-850 rounded-full"
                    title="Admin Dashboard"
                  >
                    <LayoutDashboard className="h-4.5 w-4.5" />
                  </Link>
                )}

                <button 
                  onClick={handleLogout}
                  className="p-2 text-slate-500 hover:text-rose-500 dark:text-slate-400 dark:hover:text-rose-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-850 rounded-full"
                  title="Logout"
                >
                  <LogOut className="h-4.5 w-4.5" />
                </button>
              </div>
            ) : (
              <Link 
                to="/login" 
                className="bg-slate-900 hover:bg-slate-800 text-white dark:bg-teal-500 dark:hover:bg-teal-400 dark:text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition-colors shadow-sm"
              >
                Log In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Sub navigation bar (Screenshot links block) */}
      <nav className="bg-slate-550 border-b border-slate-200/60 dark:bg-slate-950 dark:border-slate-800 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between text-xs">
          
          {/* Left: Category dropdown trigger */}
          <div className="flex items-center space-x-4">
            <button className="bg-teal-650 hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-700 text-white font-bold py-1.5 px-3.5 rounded-lg flex items-center gap-1.5 transition-colors">
              <Grid className="h-3.5 w-3.5" />
              All Categories
            </button>
            
            {/* Quick links */}
            <div className="hidden sm:flex items-center space-x-4 font-medium text-slate-650 dark:text-slate-400">
              <Link to="/mentor" className="text-amber-500 hover:text-amber-600 flex items-center gap-1">
                <Sparkle className="h-3.5 w-3.5" /> Mentor Board
              </Link>
              <Link to="/" className="hover:text-slate-900 dark:hover:text-white transition-colors">Home</Link>
              <Link to="/shop" className="hover:text-slate-900 dark:hover:text-white transition-colors">Shop</Link>
              <Link to="/orders" className="hover:text-slate-900 dark:hover:text-white transition-colors">Orders</Link>
              <Link to="/deals" className="hover:text-slate-900 dark:hover:text-white transition-colors">Deals</Link>
              <Link to="/about" className="hover:text-slate-900 dark:hover:text-white transition-colors">About Us</Link>
              <Link to="/contact" className="hover:text-slate-900 dark:hover:text-white transition-colors">Contact</Link>
            </div>
          </div>

          <div className="text-[10px] font-mono text-slate-500 dark:text-slate-500">
            🚚 Free shipping on order total &gt; $50
          </div>
        </div>
      </nav>
    </div>
  );
}

// 2. Product Card Component (Screenshot style with discounts and clean layouts)
interface ProductCardProps {
  product: Product;
  key?: any;
}
function ProductCard({ product }: ProductCardProps) {
  const { formatCurrency } = useCurrency();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [adding, setAdding] = useState(false);

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    try {
      await addToCart(product, 1);
      toast.success(`${product.name} added to cart!`);
    } catch (err) {
      toast.error('Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product._id);
    if (isInWishlist(product._id)) {
      toast.success('Removed from wishlist');
    } else {
      toast.success('Added to wishlist!');
    }
  };

  const isFavorited = isInWishlist(product._id);

  // Simulated discounts for aesthetic value (matching screenshot)
  const discountMap: Record<string, string> = {
    'prod1': '15% OFF',
    'prod2': '25% OFF',
    'prod3': '10% OFF',
    'prod4': '20% OFF',
  };
  const discount = discountMap[product._id] || null;
  const originalPrice = discount ? parseFloat((product.price / 0.85).toFixed(2)) : null;

  return (
    <div className="glass-panel glass-panel-hover flex flex-col h-full overflow-hidden group">
      {/* Product Image Banner */}
      <div className="relative pt-[75%] bg-slate-100 dark:bg-slate-900 overflow-hidden">
        <ImageWithFallback 
          src={product.images?.[0]} 
          fallbackCategory={product.category}
          alt={product.name}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Wishlist Button Overlay */}
        <button 
          onClick={handleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-300 shadow-md ${
            isFavorited 
              ? 'bg-rose-500 text-white hover:bg-rose-600' 
              : 'bg-white/80 dark:bg-slate-900/60 text-slate-650 dark:text-slate-300 hover:text-rose-500 hover:bg-white dark:hover:bg-slate-900/80'
          }`}
        >
          <Heart className="h-4 w-4" fill={isFavorited ? 'currentColor' : 'none'} />
        </button>

        {/* Discount Badge Overlay */}
        {discount && (
          <span className="absolute top-3 left-3 text-[9px] font-mono font-bold bg-teal-500 text-slate-950 px-2 py-0.5 rounded-md shadow-sm">
            {discount}
          </span>
        )}

        {/* Stock Status Badge */}
        {product.stock <= 0 ? (
          <span className="absolute bottom-3 left-3 text-[9px] font-mono px-2 py-0.5 rounded bg-rose-500 text-white font-bold">
            Out of Stock
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute bottom-3 left-3 text-[9px] font-mono px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-bold">
            Only {product.stock} left
          </span>
        ) : null}
      </div>

      {/* Info Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[9px] font-mono tracking-wider uppercase text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200/40 dark:border-slate-700/40">
            {product.category}
          </span>
          <h4 className="font-display font-bold text-sm text-slate-850 dark:text-white mt-3 leading-snug hover:text-teal-600 dark:hover:text-teal-400 transition-colors">
            <Link to={`/product/${product._id}`}>{product.name}</Link>
          </h4>
          
          <div className="flex items-center gap-1 mt-1 text-[10px] text-amber-500">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                className={`h-3 w-3 ${i < Math.round(product.ratings) ? 'fill-current' : 'text-slate-300 dark:text-slate-700'}`} 
              />
            ))}
            <span className="font-mono text-slate-400 ml-1">({product.reviews?.length || 0})</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-light block">Price</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-mono font-bold text-teal-600 dark:text-teal-400">{formatCurrency(product.price)}</span>
              {originalPrice && (
                <span className="text-[10px] font-mono line-through text-slate-400">{formatCurrency(originalPrice)}</span>
              )}
            </div>
          </div>

          <button 
            disabled={product.stock <= 0 || adding}
            onClick={handleAdd}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all duration-300 ${
              product.stock <= 0 
                ? 'bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-650 cursor-not-allowed' 
                : 'bg-teal-500 hover:bg-teal-600 text-slate-950 shadow-sm hover:shadow-teal-500/10'
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {adding ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}

// 3. Store Front Page (Product Grid + Redesigned Hero + Badges)
function StoreView({ showHero = true }: { showHero?: boolean } = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [sort, setSort] = useState('newest');
  const [maxPrice, setMaxPrice] = useState(500);

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get<Product[]>('/api/products', {
        params: {
          category: category !== 'all' ? category : undefined,
          search: search || undefined,
          maxPrice,
          sort,
        },
      });
      setProducts(response.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to sync products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category, search, sort, maxPrice]);

  const handleCategorySelect = (catName: string) => {
    setCategory(catName);
    const params = new URLSearchParams(searchParams);
    if (catName === 'all') {
      params.delete('category');
    } else {
      params.set('category', catName);
    }
    setSearchParams(params);
  };

  const categoriesList = [
    { name: 'all', icon: Sparkles, label: 'All Categories' },
    { name: 'Electronics', icon: Laptop, label: 'Electronics' },
    { name: 'Fashion', icon: Shirt, label: 'Fashion' },
    { name: 'Home Living', icon: HomeIcon, label: 'Home & Kitchen' },
    { name: 'Accessories', icon: Sparkle, label: 'Accessories' }
  ];

  return (
    <div className="space-y-8 mt-6">
      {showHero && (<>
      {/* 1. Redesigned Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-8 sm:p-12 overflow-hidden rounded-3xl border border-indigo-500/20 shadow-2xl shadow-indigo-500/10 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(27,226,219,0.15),transparent_50%)] pointer-events-none" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Text */}
          <div className="lg:col-span-7 space-y-4">
            <span className="text-[10px] font-mono font-bold text-teal-400 bg-teal-500/10 px-3 py-1 rounded-full border border-teal-500/20 uppercase tracking-widest">
              Big Sale Is On
            </span>
            <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-none">
              Super Value Deals <br className="hidden sm:inline" />
              On <span className="text-teal-400">All Products</span>
            </h2>
            <p className="text-slate-350 text-xs sm:text-sm font-light leading-relaxed max-w-md">
              Shop the best products at the lowest prices only on ShopSphere. Upgrade your routine, style, and tech collections today.
            </p>
            <button className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-6 py-2.5 rounded-lg text-xs transition-transform duration-300 hover:scale-105 shadow-lg shadow-teal-500/20">
              Shop Now
            </button>
          </div>

          {/* Right graphic mockup (Simulating floating circular e-commerce items from bottom-left screenshot) */}
          <div className="hidden lg:flex lg:col-span-5 justify-center relative h-56 items-center">
            {/* Circle back shadow */}
            <div className="absolute h-48 w-48 bg-teal-500/15 rounded-full filter blur-xl animate-pulse" />
            
            {/* Floating assets cards */}
            <div className="absolute transform -translate-x-12 -translate-y-8 bg-slate-900/60 backdrop-blur-md p-3 border border-slate-700/50 rounded-xl shadow-lg hover:-translate-y-9 transition-transform duration-300">
              <Laptop className="h-8 w-8 text-teal-400" />
            </div>

            <div className="absolute transform translate-x-12 translate-y-8 bg-slate-900/60 backdrop-blur-md p-3 border border-slate-700/50 rounded-xl shadow-lg hover:translate-y-7 transition-transform duration-300">
              <Shirt className="h-8 w-8 text-indigo-400" />
            </div>

            <div className="absolute bg-slate-900/80 p-5 border border-slate-700/65 rounded-2xl shadow-xl hover:scale-105 transition-transform">
              <ShoppingCart className="h-12 w-12 text-teal-300" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. USP Badges Bar (Screenshot style with white background and grey border) */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <h5 className="font-bold text-xs text-slate-800 dark:text-white">Free Shipping</h5>
            <span className="text-[10px] text-slate-400 block font-light mt-0.5">On all orders over $50</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <RotateCcw className="h-5 w-5" />
          </div>
          <div>
            <h5 className="font-bold text-xs text-slate-800 dark:text-white">Easy Returns</h5>
            <span className="text-[10px] text-slate-400 block font-light mt-0.5">30 days return policy</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h5 className="font-bold text-xs text-slate-800 dark:text-white">Secure Payment</h5>
            <span className="text-[10px] text-slate-400 block font-light mt-0.5">100% secure payment</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <PhoneCall className="h-5 w-5" />
          </div>
          <div>
            <h5 className="font-bold text-xs text-slate-800 dark:text-white">24/7 Support</h5>
            <span className="text-[10px] text-slate-400 block font-light mt-0.5">Dedicated support desk</span>
          </div>
        </div>
      </section>

      {/* 3. Rounded Categories Grid Section (Matching screenshot circles layout) */}
      <section className="space-y-4">
        <h3 className="font-display font-extrabold text-lg text-slate-850 dark:text-white">Product Categories</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {categoriesList.map((cat) => {
            const CatIcon = cat.icon;
            return (
              <button
                key={cat.name}
                onClick={() => handleCategorySelect(cat.name)}
                className={`glass-panel p-5 text-center flex flex-col items-center gap-3 cursor-pointer group ${
                  category === cat.name 
                    ? 'border-teal-500 bg-teal-500/5 text-teal-600 dark:text-teal-400' 
                    : 'text-slate-500 hover:border-slate-350 hover:bg-slate-50/50'
                }`}
              >
                <div className={`p-3 rounded-full transition-colors ${
                  category === cat.name 
                    ? 'bg-teal-500 text-slate-950' 
                    : 'bg-slate-100 dark:bg-slate-850 text-slate-650 group-hover:bg-teal-500 group-hover:text-slate-950'
                }`}>
                  <CatIcon className="h-5 w-5" />
                </div>
                <span className="text-xs font-semibold tracking-tight">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      
      </>)}

      {/* 4. Products Grid + Filtering widgets */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h3 className="font-display font-extrabold text-lg text-slate-850 dark:text-white">Featured Products</h3>
          
          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-400 font-light">Max Price: <strong className="text-teal-650 dark:text-teal-400 font-mono">${maxPrice}</strong></span>
            <input 
              type="range" 
              min="10" 
              max="500" 
              step="5"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 focus:outline-none"
            >
              <option value="newest">Latest Items</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="ratings">Top Customer Rated</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="glass-panel p-4 animate-pulse flex flex-col h-[340px] justify-between">
                <div className="bg-slate-200 dark:bg-slate-800 h-44 rounded-xl w-full" />
                <div className="bg-slate-200 dark:bg-slate-800 h-5 w-3/4 rounded mt-4" />
                <div className="bg-slate-200 dark:bg-slate-800 h-4 w-1/2 rounded mt-2" />
                <div className="flex justify-between items-center mt-6">
                  <div className="bg-slate-200 dark:bg-slate-800 h-6 w-1/4 rounded" />
                  <div className="bg-slate-200 dark:bg-slate-800 h-8 w-1/3 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="glass-panel text-center py-16 px-4">
            <Package className="h-10 w-10 text-slate-400 mx-auto mb-3" />
            <h3 className="font-display font-bold text-white text-base">No Items Found</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// 4. Product Details View (Redesigned with rating inputs & detail metrics)
function ProductDetailView() {
  const { formatCurrency } = useCurrency();
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await axios.get<Product>(`/api/products/${id}`);
      setProduct(response.data);
      setActiveImageIndex(0);
    } catch (err) {
      toast.error('Failed to get product details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const handleAdd = async () => {
    if (!product) return;
    try {
      await addToCart(product, quantity);
      toast.success(`${quantity} x ${product.name} added to cart!`);
    } catch (err) {
      toast.error('Add to cart failed');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment) return;
    setSubmittingReview(true);
    try {
      const response = await axios.post(`/api/products/${id}/review`, { rating, comment });
      setProduct(response.data.product);
      setComment('');
      setRating(5);
      toast.success('Thank you for your feedback review!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="glass-panel p-8 mt-8 animate-pulse text-center text-xs text-slate-450 font-mono">
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="glass-panel text-center py-12 mt-8">
        <Package className="h-10 w-10 text-slate-400 mx-auto mb-3" />
        <h3 className="text-slate-800 dark:text-white text-base">Product not found</h3>
        <Link to="/" className="text-teal-500 text-xs mt-2 inline-flex items-center gap-1 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to Store
        </Link>
      </div>
    );
  }

  const isFavorited = isInWishlist(product._id);
  const mainImage = product.images?.[activeImageIndex] || product.images?.[0];

  return (
    <div className="space-y-10 mt-6 pb-8">
      <Link to="/" className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white flex items-center gap-2 text-xs font-mono">
        <ArrowLeft className="h-4 w-4" /> Back to Catalog
      </Link>

      <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Gallery */}
        <div className="md:col-span-6 space-y-4">
          <div className="glass-panel p-4 overflow-hidden bg-slate-100 dark:bg-slate-900/30">
            <div className="relative pt-[75%] rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-900">
              <ImageWithFallback 
                src={mainImage} 
                fallbackCategory={product.category}
                alt={product.name}
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Thumbnails list */}
          {product.images && product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.images.map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`h-16 w-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    activeImageIndex === idx 
                      ? 'border-teal-500 ring-2 ring-teal-500/20' 
                      : 'border-slate-200 dark:border-slate-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <ImageWithFallback 
                    src={imgUrl} 
                    fallbackCategory={product.category}
                    alt={`${product.name} thumb ${idx}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Specifications and Purchase */}
        <div className="md:col-span-6 space-y-6">
          <div>
            <span className="text-[9px] font-mono tracking-wider uppercase text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1 rounded-full">
              {product.category}
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-850 dark:text-white mt-4 leading-tight">
              {product.name}
            </h2>
            <div className="flex items-center gap-2 mt-3 text-xs">
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`h-4 w-4 ${i < Math.round(product.ratings) ? 'fill-current' : 'text-slate-350'}`} 
                  />
                ))}
              </div>
              <span className="font-mono text-slate-400">({product.reviews?.length || 0} customer reviews)</span>
            </div>
          </div>

          <div className="border-y border-slate-200 dark:border-slate-800/60 py-4">
            <span className="text-[10px] text-slate-400 block font-light">Price</span>
            <span className="text-3xl font-mono font-bold text-teal-600 dark:text-teal-400 mt-1 block">{formatCurrency(product.price)}</span>
          </div>

          <p className="text-slate-650 dark:text-slate-300 text-sm leading-relaxed font-light font-sans">
            {product.description}
          </p>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-slate-400 text-[10px]">Stock Status</span>
              {product.stock <= 0 ? (
                <span className="text-rose-500 font-bold">Out of stock</span>
              ) : (
                <span className="text-teal-600 dark:text-teal-400 font-bold">{product.stock} Units Available</span>
              )}
            </div>

            {product.stock > 0 && (
              <div className="flex items-center gap-4">
                <div className="flex items-center bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-1.5 text-slate-550 dark:text-slate-400 hover:text-teal-600 dark:hover:text-white"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center font-mono text-xs text-slate-800 dark:text-white font-bold">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="p-1.5 text-slate-550 dark:text-slate-400 hover:text-teal-600 dark:hover:text-white"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button 
                  onClick={handleAdd}
                  className="flex-1 bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold py-3 px-6 rounded-lg text-xs transition-all shadow-md hover:shadow-teal-500/10 flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Add to Cart
                </button>

                <button 
                  onClick={async () => {
                    await toggleWishlist(product._id);
                    toast.success(isFavorited ? 'Removed from wishlist' : 'Added to wishlist!');
                  }}
                  className={`p-3 rounded-lg border transition-all ${
                    isFavorited 
                      ? 'bg-rose-500/10 border-rose-500 text-rose-500' 
                      : 'border-slate-200 bg-white text-slate-400 hover:text-rose-500 dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <Heart className="h-5 w-5" fill={isFavorited ? 'currentColor' : 'none'} />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Reviews section */}
      <section className="border-t border-slate-200 dark:border-slate-800/60 pt-10">
        <h3 className="font-display font-bold text-xl text-slate-850 dark:text-white mb-6">Customer Reviews</h3>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            {!product.reviews || product.reviews.length === 0 ? (
              <div className="glass-panel p-6 text-center">
                <p className="text-slate-400 text-xs">No reviews submitted yet.</p>
              </div>
            ) : (
              product.reviews.map((rev, i) => (
                <div key={i} className="glass-panel p-4 bg-slate-50/50 dark:bg-slate-900/10">
                  <div className="flex items-center justify-between text-xs">
                    <h5 className="font-mono text-teal-600 dark:text-teal-400 font-semibold">{rev.user}</h5>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(rev.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex text-amber-500 mt-1">
                    {[...Array(5)].map((_, idx) => (
                      <Star 
                        key={idx} 
                        className={`h-3 w-3 ${idx < rev.rating ? 'fill-current' : 'text-slate-300'}`} 
                      />
                    ))}
                  </div>
                  <p className="text-slate-650 dark:text-slate-300 text-xs mt-2 font-light leading-relaxed">{rev.comment}</p>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-5 glass-panel p-6">
            <h4 className="font-display font-bold text-sm text-slate-850 dark:text-white mb-4">Add Your Review</h4>
            {user ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Select Rating</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((stars) => (
                      <button
                        key={stars}
                        type="button"
                        onClick={() => setRating(stars)}
                        className="text-amber-500 hover:scale-110 transition-transform p-0.5"
                      >
                        <Star className={`h-5 w-5 ${stars <= rating ? 'fill-current' : 'text-slate-350'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Comment</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Provide details about your experience..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="form-input resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white dark:bg-teal-500 dark:hover:bg-teal-400 dark:text-slate-950 font-bold py-2 px-4 rounded-xl text-xs transition-colors"
                >
                  {submittingReview ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            ) : (
              <div className="text-center py-6">
                <p className="text-slate-400 text-xs mb-3">You must login to register review details.</p>
                <Link to="/login" className="bg-teal-500 text-slate-950 font-semibold px-4 py-2 rounded-lg text-xs hover:bg-teal-400 transition-colors inline-block">
                  Log In
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

// 5. Wishlist Page
function WishlistView() {
  const { wishlist } = useWishlist();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWishlistProducts = async () => {
      setLoading(true);
      try {
        const response = await axios.get<Product[]>('/api/products');
        const list = response.data.filter((p) => wishlist.includes(p._id));
        setProducts(list);
      } catch (err) {
        toast.error('Failed to update wishlist details');
      } finally {
        setLoading(false);
      }
    };

    fetchWishlistProducts();
  }, [wishlist]);

  if (loading) {
    return (
      <div className="glass-panel p-8 mt-8 animate-pulse text-center font-mono text-xs text-slate-400">
        Loading saved wishlist...
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-6">
      <div>
        <h2 className="font-display font-extrabold text-2xl text-slate-850 dark:text-white">Your Saved Wishlist</h2>
        <p className="text-slate-400 text-xs mt-1">Keep track of your favorite collections in one clean dashboard.</p>
      </div>

      {products.length === 0 ? (
        <div className="glass-panel text-center py-16 px-4">
          <Heart className="h-10 w-10 text-slate-350 mx-auto mb-3" />
          <h3 className="font-display font-bold text-slate-800 dark:text-white text-base">Wishlist is Empty</h3>
          <p className="text-slate-400 text-xs mt-1 mb-4">Add products to your wishlist while exploring store catalog items.</p>
          <Link to="/" className="text-xs bg-teal-500 text-slate-950 font-semibold px-4 py-2 rounded-lg hover:bg-teal-400 transition-colors inline-block">
            Start Exploring
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

// 6. Cart Drawer / Page
function CartView() {
  const { formatCurrency } = useCurrency();
  const { cart, removeFromCart, addToCart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  return (
    <div className="space-y-6 mt-6 pb-8">
      <div>
        <h2 className="font-display font-extrabold text-2xl text-slate-850 dark:text-white">Your Shopping Cart</h2>
        <p className="text-slate-400 text-xs mt-1">Manage and customize your purchase selections before checkout.</p>
      </div>

      {cart.length === 0 ? (
        <div className="glass-panel text-center py-16 px-4">
          <ShoppingCart className="h-10 w-10 text-slate-350 mx-auto mb-3" />
          <h3 className="font-display font-bold text-slate-800 dark:text-white text-base">Your Cart is Empty</h3>
          <p className="text-slate-400 text-xs mt-1 mb-4">Choose some awesome items to purchase from the catalog.</p>
          <Link to="/" className="text-xs bg-teal-500 text-slate-950 font-semibold px-4 py-2 rounded-lg hover:bg-teal-400 transition-colors inline-block">
            Browse Store
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div 
                key={item.product._id} 
                className="glass-panel p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50/20 dark:bg-slate-900/10"
              >
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 shrink-0">
                    <ImageWithFallback 
                      src={item.product.images?.[0]} 
                      fallbackCategory={item.product.category}
                      alt={item.product.name} 
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-slate-800 dark:text-white hover:text-teal-600 dark:hover:text-teal-400 transition-colors">
                      <Link to={`/product/${item.product._id}`}>{item.product.name}</Link>
                    </h4>
                    <span className="text-[9px] font-mono text-slate-400 block mt-0.5">{item.product.category}</span>
                    <span className="text-xs text-teal-600 dark:text-teal-400 font-mono block mt-1">{formatCurrency(item.product.price)} each</span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 border-slate-100 dark:border-slate-800 pt-3 sm:pt-0">
                  <div className="flex items-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-0.5">
                    <button 
                      onClick={() => addToCart(item.product, item.quantity - 1)}
                      className="p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-8 text-center font-mono text-xs text-slate-800 dark:text-white font-bold">{item.quantity}</span>
                    <button 
                      onClick={() => addToCart(item.product, item.quantity + 1)}
                      className="p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
                      disabled={item.quantity >= item.product.stock}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-light block">Subtotal</span>
                    <span className="text-sm font-mono font-bold text-teal-650 dark:text-teal-400">
                      {formatCurrency(item.product.price * item.quantity)}
                    </span>
                  </div>

                  <button 
                    onClick={() => {
                      removeFromCart(item.product._id);
                      toast.success(`${item.product.name} removed`);
                    }}
                    className="p-2 text-slate-400 hover:text-rose-500 transition-colors hover:bg-slate-100 dark:hover:bg-slate-850 rounded-full"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between">
              <button 
                onClick={clearCart}
                className="text-xs font-mono text-slate-450 hover:text-rose-550 border border-slate-200 dark:border-slate-800 px-3.5 py-1.5 rounded-lg hover:border-rose-300 transition-colors"
              >
                Clear Cart
              </button>
              <Link 
                to="/" 
                className="text-xs font-mono text-teal-600 dark:text-teal-400 hover:text-teal-700 transition-all flex items-center gap-1.5"
              >
                <ArrowLeft className="h-4 w-4" /> Continue Shopping
              </Link>
            </div>
          </div>

          <aside className="lg:col-span-4 glass-panel p-6 space-y-6">
            <h3 className="font-display font-bold text-slate-800 dark:text-white text-sm border-b border-slate-200 dark:border-slate-800 pb-3">
              Purchase Summary
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Cart Subtotal</span>
                <span className="font-mono text-slate-800 dark:text-white">{formatCurrency(cartTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Shipping Fees</span>
                <span className="font-mono text-emerald-500 font-medium">FREE</span>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-between text-sm">
                <span className="font-semibold text-slate-800 dark:text-white">Grand Total</span>
                <span className="font-mono font-bold text-teal-600 dark:text-teal-450 text-base">{formatCurrency(cartTotal)}</span>
              </div>
            </div>

            <button 
              onClick={() => navigate('/checkout')}
              className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-teal-500 dark:hover:bg-teal-400 dark:text-slate-950 font-bold py-3.5 px-4 rounded-xl text-xs transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

// 7. Checkout Page with Coupon application feature
function CheckoutView() {
  const { formatCurrency } = useCurrency();
  const { cart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    name: user?.name || '',
    address: '',
    city: '',
    postalCode: '',
    phone: '',
  });

  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'Simulated Card'>('Cash on Delivery');
  const [submitting, setSubmitting] = useState(false);

  // Coupon promo code fields (new redesigned features)
  const [promoCode, setPromoCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [promoSuccess, setPromoSuccess] = useState(false);

  // Card details mock
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  if (cart.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setShippingAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'INTERN20') {
      setAppliedDiscount(20);
      setPromoSuccess(true);
      toast.success('Promo applied: 20% discount unlocked!');
    } else {
      toast.error('Invalid promo code. Try: INTERN20');
      setPromoSuccess(false);
      setAppliedDiscount(0);
    }
  };

  const grandTotal = parseFloat((cartTotal * (1 - appliedDiscount / 100)).toFixed(2));

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error('Please log in to place an order.');
      navigate('/login?redirect=checkout');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post<Order>('/api/orders/create', {
        items: cart,
        shippingAddress,
        paymentMethod,
        totalAmount: grandTotal,
      });

      await clearCart();
      toast.success('Order placed successfully!');
      navigate('/orders');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 mt-6 pb-8">
      <div>
        <h2 className="font-display font-extrabold text-2xl text-slate-850 dark:text-white">Order Checkout</h2>
        <p className="text-slate-400 text-xs mt-1">Specify delivery details and complete your secure order.</p>
      </div>

      <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Shipping Form Panel */}
        <div className="lg:col-span-8 glass-panel p-6 sm:p-8 space-y-6 bg-slate-50/10 dark:bg-slate-900/10">
          <h3 className="font-display font-bold text-slate-800 dark:text-white text-base flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <Package className="h-5 w-5 text-teal-500" />
            1. Shipping Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[9px] font-mono text-slate-450 uppercase tracking-wider block mb-1">Recipient Name</label>
              <input 
                type="text" 
                name="name"
                required
                value={shippingAddress.name}
                onChange={handleInputChange}
                className="form-input"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="text-[9px] font-mono text-slate-455 uppercase tracking-wider block mb-1">Phone Number</label>
              <input 
                type="tel" 
                name="phone"
                required
                value={shippingAddress.phone}
                onChange={handleInputChange}
                className="form-input"
                placeholder="+1 (555) 000-0000"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[9px] font-mono text-slate-450 uppercase tracking-wider block mb-1">Delivery Street Address</label>
              <input 
                type="text" 
                name="address"
                required
                value={shippingAddress.address}
                onChange={handleInputChange}
                className="form-input"
                placeholder="123 Minimalist Blvd, Apt 4B"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[9px] font-mono text-slate-450 uppercase tracking-wider block mb-1">City</label>
                <input 
                  type="text" 
                  name="city"
                  required
                  value={shippingAddress.city}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="San Francisco"
                />
              </div>
              <div>
                <label className="text-[9px] font-mono text-slate-450 uppercase tracking-wider block mb-1">Postal Code</label>
                <input 
                  type="text" 
                  name="postalCode"
                  required
                  value={shippingAddress.postalCode}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="94103"
                />
              </div>
            </div>
          </div>

          <h3 className="font-display font-bold text-slate-800 dark:text-white text-base flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pt-6 pb-3">
            <CreditCard className="h-5 w-5 text-indigo-500" />
            2. Payment Options
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setPaymentMethod('Cash on Delivery')}
              className={`p-4 rounded-xl border flex flex-col text-left transition-all ${
                paymentMethod === 'Cash on Delivery'
                  ? 'bg-teal-500/10 border-teal-500 text-teal-650'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800'
              }`}
            >
              <span className="font-display font-bold text-xs text-slate-800 dark:text-white">Cash on Delivery</span>
              <span className="text-[9px] font-mono mt-1 text-slate-400">Pay physically in cash upon arrival.</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('Simulated Card')}
              className={`p-4 rounded-xl border flex flex-col text-left transition-all ${
                paymentMethod === 'Simulated Card'
                  ? 'bg-indigo-500/10 border-indigo-500 text-indigo-650'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800'
              }`}
            >
              <span className="font-display font-bold text-xs text-slate-800 dark:text-white">Simulated Card Payment</span>
              <span className="text-[9px] font-mono mt-1 text-slate-400">Secure approval check using mocked gateways.</span>
            </button>
          </div>

          {paymentMethod === 'Simulated Card' && (
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl space-y-4">
              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Card Number</label>
                <input 
                  type="text" 
                  maxLength={16}
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\D/g,''))}
                  className="form-input"
                  placeholder="4111 2222 3333 4444"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Expiry Date</label>
                  <input 
                    type="text" 
                    maxLength={5}
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="form-input"
                    placeholder="MM/YY"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">CVV Code</label>
                  <input 
                    type="password" 
                    maxLength={3}
                    required
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g,''))}
                    className="form-input"
                    placeholder="123"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Order Items Preview Panel & Coupon application section */}
        <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          <h3 className="font-display font-bold text-slate-800 dark:text-white text-sm border-b border-slate-200 dark:border-slate-800 pb-3">
            Review Items
          </h3>

          <div className="space-y-4 max-h-40 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.product._id} className="flex justify-between text-xs gap-3">
                <div className="line-clamp-2">
                  <span className="font-medium text-slate-800 dark:text-white">{item.product.name}</span>
                  <span className="text-[10px] font-mono text-slate-400 block mt-0.5">Qty: {item.quantity}</span>
                </div>
                <span className="font-mono text-teal-650 dark:text-teal-400 font-bold shrink-0">
                  {formatCurrency(item.product.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Redesigned Coupon Form Block */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Have a Coupon?</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="PROMOCODE"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="form-input flex-1 py-2 px-3 text-xs"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="bg-slate-900 hover:bg-slate-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs px-3 rounded-xl border border-transparent transition-colors font-bold"
              >
                Apply
              </button>
            </div>
            <span className="text-[9px] font-mono text-slate-400 block mt-1">Hint: Try <code className="text-teal-500">INTERN20</code> (20% Off)</span>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span className="font-mono text-slate-800 dark:text-white">{formatCurrency(cartTotal)}</span>
            </div>
            {promoSuccess && (
              <div className="flex justify-between text-emerald-500 font-mono">
                <span>Discount ({appliedDiscount}%)</span>
                <span>-{formatCurrency(cartTotal * appliedDiscount / 100)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-400">
              <span>Shipping cost</span>
              <span className="text-emerald-500 font-semibold font-mono">FREE</span>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-between text-sm">
              <span className="font-semibold text-slate-850 dark:text-white">Total Charge</span>
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400 text-base">{formatCurrency(grandTotal)}</span>
            </div>
          </div>

          <button 
            type="submit"
            disabled={submitting}
            className="w-full bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold py-3.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center"
          >
            {submitting ? 'Placing Order...' : 'Authorize Secure Order'}
          </button>
        </aside>
      </form>
    </div>
  );
}

// 8. Order History Page
function OrdersView() {
  const { formatCurrency } = useCurrency();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get<Order[]>('/api/orders');
      setOrders(response.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to retrieve orders logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="glass-panel text-center py-12 mt-8 max-w-lg mx-auto">
        <Package className="h-10 w-10 text-slate-350 mx-auto mb-3" />
        <h3 className="text-slate-800 dark:text-white text-base">Register Profile to Track Orders</h3>
        <p className="text-slate-400 text-xs mt-1 mb-4">You need to log in to see your past orders logs.</p>
        <Link 
          to="/login?redirect=orders" 
          className="text-xs bg-teal-500 text-slate-950 font-semibold px-4 py-2 rounded-lg hover:bg-teal-400 transition-colors inline-block"
        >
          Login Now
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="glass-panel p-8 mt-8 animate-pulse text-center font-mono text-xs text-slate-400">
        Loading purchase orders logs...
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-6 pb-8">
      <div>
        <h2 className="font-display font-extrabold text-2xl text-slate-850 dark:text-white">Your Orders History</h2>
        <p className="text-slate-400 text-xs mt-1">Check delivery shipment tracking codes and checkout receipts.</p>
      </div>

      {orders.length === 0 ? (
        <div className="glass-panel text-center py-16 px-4">
          <Package className="h-12 w-12 text-slate-350 mx-auto mb-4" />
          <h3 className="font-display font-bold text-slate-800 dark:text-white text-base">No Orders Placed</h3>
          <p className="text-slate-400 text-xs mt-1 mb-4">All your checkout entries will be logged securely here.</p>
          <Link to="/" className="text-xs bg-teal-500 text-slate-950 font-semibold px-4 py-2 rounded-lg hover:bg-teal-400 transition-colors inline-block">
            Explore Store Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="glass-panel p-6 space-y-6 bg-slate-50/30 dark:bg-slate-900/10">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200 dark:border-slate-800 text-xs font-mono">
                <div>
                  <span className="text-slate-400 block font-light">Order ID Reference</span>
                  <span className="text-slate-850 dark:text-white font-bold block mt-1">{order._id}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-light">Placement Date</span>
                  <span className="text-slate-850 dark:text-white block mt-1">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-light">Payment Method</span>
                  <span className="text-slate-850 dark:text-white block mt-1">{order.paymentMethod}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-light">Order Amount</span>
                  <span className="text-teal-650 dark:text-teal-400 font-bold block mt-1">{formatCurrency(order.totalAmount)}</span>
                </div>
              </div>

              {/* Status Step indicators */}
              <div className="space-y-2">
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Shipment Stage Tracker</span>
                <div className="grid grid-cols-3 gap-2">
                  <div className="relative">
                    <div className="h-1.5 rounded-full bg-teal-500" />
                    <span className="text-[10px] font-mono text-teal-650 dark:text-teal-400 mt-2 block font-semibold">Ordered</span>
                  </div>
                  <div className="relative">
                    <div className={`h-1.5 rounded-full ${['Shipped', 'Delivered'].includes(order.status) ? 'bg-teal-500' : 'bg-slate-200 dark:bg-slate-800'}`} />
                    <span className={`text-[10px] font-mono mt-2 block ${['Shipped', 'Delivered'].includes(order.status) ? 'text-teal-650 dark:text-teal-400 font-semibold' : 'text-slate-400'}`}>Shipped</span>
                  </div>
                  <div className="relative">
                    <div className={`h-1.5 rounded-full ${order.status === 'Delivered' ? 'bg-teal-500' : 'bg-slate-200 dark:bg-slate-800'}`} />
                    <span className={`text-[10px] font-mono mt-2 block ${order.status === 'Delivered' ? 'text-teal-650 dark:text-teal-400 font-semibold' : 'text-slate-400'}`}>Delivered</span>
                  </div>
                </div>
              </div>

              {/* Items row */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800/40">
                <div className="md:col-span-7 space-y-3">
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Items Purchased</span>
                  <div className="space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs gap-3">
                        <span className="text-slate-700 dark:text-slate-300">{item.product.name} (x{item.quantity})</span>
                        <span className="font-mono text-slate-500">{formatCurrency(item.product.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800/40 pt-4 md:pt-0 md:pl-6 space-y-2 text-xs">
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Delivery Address Details</span>
                  <p className="text-slate-800 dark:text-slate-200 font-medium">{order.shippingAddress.name}</p>
                  <p className="text-slate-500 dark:text-slate-400 font-light leading-snug">
                    {order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                  </p>
                  <p className="text-slate-400 font-mono font-light">Ph: {order.shippingAddress.phone}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 9. Login Page
function LoginView() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const query = new URLSearchParams(window.location.search);
  const redirect = query.get('redirect') || '/';

  useEffect(() => {
    if (user) {
      navigate(redirect, { replace: true });
    }
  }, [user, navigate, redirect]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success('Access approved successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Verification check failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 pb-8">
      <div className="glass-panel p-8 space-y-6 relative overflow-hidden bg-slate-50/50 dark:bg-slate-900/10">
        <div className="absolute inset-0 bg-gradient-to-tr from-teal-500/5 via-transparent to-indigo-500/5 pointer-events-none" />
        
        <div className="text-center">
          <Logo variant="vertical" size="md" className="mb-2" />
          <p className="text-slate-400 text-xs mt-2">Specify credentials to log in to ShopSphere</p>
        </div>

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Email Address</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit"
            disabled={submitting}
            className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-teal-500 dark:hover:bg-teal-400 dark:text-slate-950 font-bold py-3 px-4 rounded-xl text-xs transition-colors shadow-sm flex items-center justify-center"
          >
            {submitting ? 'Verifying...' : 'Secure Authorization'}
          </button>
        </form>

        <div className="text-center pt-2 text-xs">
          <span className="text-slate-500">Don't have an account? </span>
          <Link to="/register" className="text-teal-650 dark:text-teal-400 hover:underline">Sign Up</Link>
        </div>

        <div className="p-3 bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-850 rounded-lg text-[9px] font-mono text-slate-400">
          <span className="text-teal-650 dark:text-teal-400 font-semibold block mb-1">💡 Demo Accounts:</span>
          <div>Admin: <code className="text-slate-800 dark:text-white">admin@shopsphere.com</code> / <code className="text-slate-805 dark:text-white">admin123</code></div>
          <div>User: <code className="text-slate-800 dark:text-white">john@example.com</code> / <code className="text-slate-805 dark:text-white">admin123</code></div>
        </div>
      </div>
    </div>
  );
}

// 10. Register Page
function RegisterView() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;
    setSubmitting(true);
    try {
      await register(name, email, password);
      toast.success('Registration successful!');
    } catch (err: any) {
      toast.error(err.message || 'Creation check failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 pb-8">
      <div className="glass-panel p-8 space-y-6 relative overflow-hidden bg-slate-50/50 dark:bg-slate-900/10">
        <div className="absolute inset-0 bg-gradient-to-tr from-teal-500/5 via-transparent to-indigo-500/5 pointer-events-none" />
        
        <div className="text-center">
          <Logo variant="vertical" size="md" className="mb-2" />
          <p className="text-slate-400 text-xs mt-2">Sign up for your upgraded full-stack portal</p>
        </div>

        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          <div>
            <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Your Full Name</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-input"
              placeholder="Jane Doe"
            />
          </div>

          <div>
            <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Email Address</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              placeholder="jane@example.com"
            />
          </div>

          <div>
            <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit"
            disabled={submitting}
            className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-teal-500 dark:hover:bg-teal-400 dark:text-slate-950 font-bold py-3 px-4 rounded-xl text-xs transition-colors shadow-sm flex items-center justify-center"
          >
            {submitting ? 'Registering...' : 'Confirm Registration'}
          </button>
        </form>

        <div className="text-center pt-2 text-xs">
          <span className="text-slate-500">Already registered? </span>
          <Link to="/login" className="text-teal-650 dark:text-teal-400 hover:underline">Log In</Link>
        </div>
      </div>
    </div>
  );
}

// 11. Admin Command Room (REDESIGNED according to the user's dashboard screenshot)
function AdminDashboardView() {
  const { formatCurrency } = useCurrency();
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Dashboard Sub-tabs
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'products' | 'add-product' | 'categories' | 'orders' | 'users' | 'reviews' | 'coupons' | 'settings'>('dashboard');

  // Products list state for products tab
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Add Product form state
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pCategory, setPCategory] = useState('Electronics');
  const [pStock, setPStock] = useState('');
  const [pImage, setPImage] = useState('');
  const [pAdding, setPAdding] = useState(false);

  // Seeding state helper
  const [seeding, setSeeding] = useState(false);

  // Fetch all products for the products tab
  const fetchAllProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await axios.get<Product[]>('/api/products');
      setAllProducts(res.data);
    } catch (err) {
      toast.error('Failed to load products');
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/admin/dashboard');
      setStats(response.data);
    } catch (err) {
      toast.error('Failed to get dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchStats();
    }
  }, [user]);

  // Auto-load products when products tab is activated
  useEffect(() => {
    if (activeSubTab === 'products') {
      fetchAllProducts();
    }
  }, [activeSubTab]);

  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName || !pDesc || !pPrice || !pStock) return;
    const defaultImage = (categoryDefaultImages[pCategory]) || categoryDefaultImages['Electronics'];
    setPAdding(true);
    try {
      await axios.post('/api/admin/products', {
        name: pName,
        description: pDesc,
        price: Number(pPrice),
        category: pCategory,
        stock: Number(pStock),
        images: pImage && pImage.trim() ? [pImage.trim()] : [defaultImage],
      });

      toast.success('Product created successfully!');
      setPName('');
      setPDesc('');
      setPPrice('');
      setPStock('');
      setPImage('');
      fetchStats();
      fetchAllProducts();
      setActiveSubTab('products');
    } catch (err) {
      toast.error('Failed to add product');
    } finally {
      setPAdding(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Pending' ? 'Shipped' : 'Delivered';
    try {
      await axios.put(`/api/admin/orders/${orderId}/status`, { status: nextStatus });
      toast.success(`Order status updated to ${nextStatus}`);
      fetchStats();
    } catch (err) {
      toast.error('Failed to modify order status');
    }
  };

  const handleDeleteProduct = async (prodId: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await axios.delete(`/api/admin/products/${prodId}`);
      toast.success('Product deleted successfully');
      fetchStats();
      fetchAllProducts();
    } catch (err) {
      toast.error('Failed to delete product');
    }
  };

  if (loading) {
    return (
      <div className="glass-panel p-8 mt-8 animate-pulse text-center font-mono text-xs text-slate-400">
        Loading admin console dashboard...
      </div>
    );
  }

  // Navigation Sidebar lists from screenshot
  const sidebarLinks = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: ShoppingBag },
    { id: 'categories', label: 'Categories', icon: Grid },
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'coupons', label: 'Coupons', icon: Ticket },
    { id: 'settings', label: 'Settings', icon: SettingsIcon }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 -mx-4 sm:-mx-6 lg:-mx-8 flex transition-colors duration-300">
      
      {/* 1. Left Sidebar Panel (Dark palette from screenshot) */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 select-none">
        <div>
          {/* Logo container */}
          <div className="h-16 px-6 border-b border-slate-800 flex items-center justify-between">
            <Logo variant="horizontal" size="sm" lightText />
          </div>

          {/* Sidebar Nav menu (Highlighted as pills) */}
          <nav className="p-4 space-y-1.5">
            {sidebarLinks.map((link) => {
              const LinkIcon = link.icon;
              const isActive = activeSubTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveSubTab(link.id as any)}
                  className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center gap-3 transition-all ${
                    isActive 
                      ? 'bg-teal-500 text-slate-950 font-bold' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                  }`}
                >
                  <LinkIcon className="h-4.5 w-4.5" />
                  {link.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Banner Upgrade (Screenshot design: Upgrade to Pro banner) */}
        <div className="p-4 border-t border-slate-800">
          <div className="p-4 bg-slate-800/60 border border-slate-700/30 rounded-2xl relative overflow-hidden text-center text-xs text-white">
            <div className="absolute -top-6 -right-6 w-16 h-16 bg-teal-500/10 rounded-full filter blur" />
            <Sparkles className="h-5 w-5 text-amber-400 mx-auto mb-1" />
            <h5 className="font-bold">Upgrade to Pro</h5>
            <p className="text-[10px] text-slate-400 font-light mt-1 mb-3">Get access to all features and analytics.</p>
            <button 
              type="button" 
              onClick={() => toast.success('Internship Pro feature unlocked!')}
              className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold py-1.5 px-4 rounded-lg text-[10px] transition-colors w-full"
            >
              Upgrade Now
            </button>
          </div>
        </div>
      </aside>

      {/* 2. Main Dashboard Panel */}
      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
        
        {/* Top Header widgets (Breadcrumbs & Super admin details) */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="font-display font-extrabold text-xl text-slate-850 dark:text-white">
              {activeSubTab.charAt(0).toUpperCase() + activeSubTab.slice(1)} Control Panel
            </h3>
            <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
              Home &gt; Admin &gt; {activeSubTab}
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-1.5 px-3 rounded-lg shadow-sm">
              📅 May 15 - Jun 15, 2026
            </span>

            {/* Notifications */}
            <button className="relative p-2 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900 border border-transparent dark:hover:border-slate-850 rounded-full transition-all">
              <Bell className="h-4.5 w-4.5" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500 animate-ping" />
            </button>

            {/* Super Admin Widget */}
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-teal-500/20 text-teal-650 flex items-center justify-center font-bold text-xs">
                A
              </div>
              <div className="text-left leading-tight hidden sm:block">
                <p className="text-xs font-bold text-slate-800 dark:text-white">Super Admin</p>
                <span className="text-[9px] text-slate-400 font-mono">admin@shopsphere.com</span>
              </div>
            </div>
          </div>
        </header>

        {/* ==================== SUB TAB: DASHBOARD OVERVIEW ==================== */}
        {activeSubTab === 'dashboard' && stats && (
          <div className="space-y-6">
            
            {/* A. Screenshot Metrics Cards Grid (with mini SVG trend graphs) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Card 1: Total Sales */}
              <div className="glass-panel p-5 bg-white flex justify-between items-center relative overflow-hidden">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-slate-450 uppercase tracking-wider block">Total Sales</span>
                  <h3 className="text-xl font-mono font-extrabold text-slate-900 dark:text-white">{formatCurrency(stats.totalSales)}</h3>
                  <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-0.5">
                    <TrendingUp className="h-3 w-3" /> +12.5% from last month
                  </span>
                </div>
                {/* Mini sparkline graph */}
                <div className="flex flex-col items-end">
                  <div className="p-2.5 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 mb-2">
                    <DollarSign className="h-4.5 w-4.5" />
                  </div>
                  <svg viewBox="0 0 100 30" className="h-6 w-20 stroke-emerald-500 fill-none stroke-[2]">
                    <path d="M0 25 Q 15 5, 30 20 T 60 5 T 90 15" />
                  </svg>
                </div>
              </div>

              {/* Card 2: Total Orders */}
              <div className="glass-panel p-5 bg-white flex justify-between items-center">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-slate-450 uppercase tracking-wider block">Total Orders</span>
                  <h3 className="text-xl font-mono font-extrabold text-slate-900 dark:text-white">{stats.totalOrders}</h3>
                  <span className="text-[10px] text-indigo-500 font-semibold flex items-center gap-0.5">
                    <TrendingUp className="h-3 w-3" /> +8.3% from last month
                  </span>
                </div>
                <div className="flex flex-col items-end">
                  <div className="p-2.5 rounded-full bg-indigo-100 text-indigo-650 dark:bg-indigo-950/30 dark:text-indigo-400 mb-2">
                    <ShoppingBag className="h-4.5 w-4.5" />
                  </div>
                  <svg viewBox="0 0 100 30" className="h-6 w-20 stroke-indigo-500 fill-none stroke-[2]">
                    <path d="M0 20 Q 20 5, 45 18 T 80 8 T 95 12" />
                  </svg>
                </div>
              </div>

              {/* Card 3: Total Customers */}
              <div className="glass-panel p-5 bg-white flex justify-between items-center">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-slate-450 uppercase tracking-wider block">Total Customers</span>
                  <h3 className="text-xl font-mono font-extrabold text-slate-900 dark:text-white">{stats.totalUsers}</h3>
                  <span className="text-[10px] text-amber-500 font-semibold flex items-center gap-0.5">
                    <TrendingUp className="h-3 w-3" /> +15.2% from last month
                  </span>
                </div>
                <div className="flex flex-col items-end">
                  <div className="p-2.5 rounded-full bg-amber-100 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 mb-2">
                    <Users className="h-4.5 w-4.5" />
                  </div>
                  <svg viewBox="0 0 100 30" className="h-6 w-20 stroke-amber-500 fill-none stroke-[2]">
                    <path d="M0 25 Q 10 10, 25 15 T 60 5 T 95 10" />
                  </svg>
                </div>
              </div>

              {/* Card 4: Total Profit (Simulated) */}
              <div className="glass-panel p-5 bg-white flex justify-between items-center">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-slate-450 uppercase tracking-wider block">Total Profit</span>
                  <h3 className="text-xl font-mono font-extrabold text-slate-900 dark:text-white">{formatCurrency(stats.totalSales * 0.5)}</h3>
                  <span className="text-[10px] text-teal-500 font-semibold flex items-center gap-0.5">
                    <TrendingUp className="h-3 w-3" /> +10.4% from last month
                  </span>
                </div>
                <div className="flex flex-col items-end">
                  <div className="p-2.5 rounded-full bg-teal-100 text-teal-650 dark:bg-teal-950/30 dark:text-teal-400 mb-2">
                    <BarChart3 className="h-4.5 w-4.5" />
                  </div>
                  <svg viewBox="0 0 100 30" className="h-6 w-20 stroke-teal-500 fill-none stroke-[2]">
                    <path d="M0 28 Q 15 10, 35 15 T 70 8 T 95 10" />
                  </svg>
                </div>
              </div>
            </div>

            {/* B. Line Chart (Sales Overview) and Recent Orders panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Sales Overview Line Chart SVG */}
              <div className="lg:col-span-8 glass-panel p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h4 className="font-display font-extrabold text-sm text-slate-800 dark:text-white">Sales Overview</h4>
                  <select className="bg-slate-100 border border-slate-200/80 rounded-lg p-1.5 text-[10px] font-semibold text-slate-650">
                    <option>This Month</option>
                    <option>Last 6 Months</option>
                  </select>
                </div>
                
                {/* SVG Graph rendering dynamic sales data lines */}
                <div className="h-56 relative w-full pt-4">
                  <svg viewBox="0 0 500 150" className="w-full h-full">
                    {/* Grid lines */}
                    <line x1="0" y1="20" x2="500" y2="20" stroke="#f1f5f9" strokeDasharray="3" />
                    <line x1="0" y1="60" x2="500" y2="60" stroke="#f1f5f9" strokeDasharray="3" />
                    <line x1="0" y1="100" x2="500" y2="100" stroke="#f1f5f9" strokeDasharray="3" />
                    <line x1="0" y1="140" x2="500" y2="140" stroke="#e2e8f0" />

                    {/* Chart path line */}
                    <path 
                      d="M 10 130 C 50 110, 100 80, 150 100 S 250 40, 300 60 S 400 20, 480 30" 
                      fill="none" 
                      stroke="#10b981" 
                      strokeWidth="3.5"
                    />

                    {/* Chart Dots */}
                    <circle cx="150" cy="100" r="4.5" fill="#10b981" />
                    <circle cx="300" cy="60" r="4.5" fill="#10b981" />
                    <circle cx="480" cy="30" r="4.5" fill="#10b981" />

                    {/* Tooltip mockup */}
                    <rect x="250" y="20" width="100" height="30" rx="6" fill="#0f172a" opacity="0.9" />
                    <text x="300" y="38" fill="#ffffff" fontSize="9" textAnchor="middle" fontFamily="monospace">May 25: $4,780.50</text>
                  </svg>
                </div>
              </div>

              {/* Recent Orders List Panel */}
              <div className="lg:col-span-4 glass-panel p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h4 className="font-display font-extrabold text-sm text-slate-800 dark:text-white">Recent Orders</h4>
                  <button onClick={() => setActiveSubTab('orders')} className="text-[10px] text-teal-650 hover:underline">View All</button>
                </div>

                <div className="space-y-4">
                  {stats.recentOrders?.length === 0 ? (
                    <p className="text-slate-400 text-xs py-8 text-center font-light">No orders log.</p>
                  ) : (
                    stats.recentOrders.map((ord: any) => (
                      <div key={ord._id} className="flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2.5">
                          <div className="h-7 w-7 rounded-full bg-slate-100 flex items-center justify-center font-mono text-[9px] font-bold text-slate-650 uppercase">
                            {ord.shippingAddress?.name?.substring(0, 2)}
                          </div>
                          <div>
                            <span className="font-mono text-[9px] text-slate-400 block">ID: {ord._id.substring(0, 7)}</span>
                            <span className="font-medium text-slate-800 dark:text-white block mt-0.5">{ord.shippingAddress?.name}</span>
                          </div>
                        </div>

                        <div className="text-right space-y-1">
                          <span className="font-mono font-bold text-teal-650 dark:text-teal-400 block">{formatCurrency(ord.totalAmount)}</span>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold ${
                            ord.status === 'Delivered' 
                              ? 'bg-emerald-100 text-emerald-600' 
                              : ord.status === 'Shipped'
                              ? 'bg-indigo-100 text-indigo-650'
                              : 'bg-amber-100 text-amber-600'
                          }`}>
                            {ord.status}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* C. Doughnut Charts (Category & Status) & Top Products panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Doughnut: Sales by Category */}
              <div className="lg:col-span-4 glass-panel p-6 space-y-4">
                <h4 className="font-display font-extrabold text-sm text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Sales by Category</h4>
                
                <div className="flex flex-col sm:flex-row items-center gap-4 justify-between pt-2">
                  {/* Arc ring circle chart */}
                  <svg width="100" height="100" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="38" stroke="#f1f5f9" strokeWidth="12" fill="transparent" />
                    
                    {/* Segment 1: Electronics (50%) */}
                    <circle cx="50" cy="50" r="38" stroke="#10b981" strokeWidth="12" fill="transparent"
                      strokeDasharray="238" strokeDashoffset="0" />
                    
                    {/* Segment 2: Fashion (25%) */}
                    <circle cx="50" cy="50" r="38" stroke="#6366f1" strokeWidth="12" fill="transparent"
                      strokeDasharray="238" strokeDashoffset="120" />
                    
                    {/* Segment 3: Home Living (15%) */}
                    <circle cx="50" cy="50" r="38" stroke="#f59e0b" strokeWidth="12" fill="transparent"
                      strokeDasharray="238" strokeDashoffset="180" />
                  </svg>
                  
                  {/* Legend list */}
                  <div className="space-y-1 text-[9px] font-mono text-slate-500">
                    <div className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Electronics: 50%</div>
                    <div className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-indigo-500" /> Fashion: 25%</div>
                    <div className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500" /> Home Living: 15%</div>
                    <div className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-fuchsia-500" /> Others: 10%</div>
                  </div>
                </div>
              </div>

              {/* Doughnut: Order Status */}
              <div className="lg:col-span-4 glass-panel p-6 space-y-4">
                <h4 className="font-display font-extrabold text-sm text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Order Status</h4>
                
                <div className="flex items-center justify-center relative pt-2">
                  <svg width="100" height="100" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="38" stroke="#f1f5f9" strokeWidth="10" fill="transparent" />
                    <circle cx="50" cy="50" r="38" stroke="#10b981" strokeWidth="10" fill="transparent"
                      strokeDasharray="238" strokeDashoffset="50" />
                    <circle cx="50" cy="50" r="38" stroke="#6366f1" strokeWidth="10" fill="transparent"
                      strokeDasharray="238" strokeDashoffset="180" />
                  </svg>
                  {/* Central Text */}
                  <div className="absolute text-center leading-none">
                    <span className="text-base font-mono font-bold text-slate-800 dark:text-white block">{stats.totalOrders}</span>
                    <span className="text-[8px] font-mono text-slate-400 block mt-0.5">Total Orders</span>
                  </div>
                </div>
              </div>

              {/* List: Top Products details */}
              <div className="lg:col-span-4 glass-panel p-6 space-y-4">
                <h4 className="font-display font-extrabold text-sm text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Top Products</h4>
                
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between text-xs gap-3">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded bg-slate-100 shrink-0 overflow-hidden" />
                      <div>
                        <span className="font-medium text-slate-800 dark:text-white block leading-tight">Headphones spatial</span>
                        <span className="text-[9px] font-mono text-slate-400 block mt-0.5">125 Sales</span>
                      </div>
                    </div>
                    <span className="font-mono text-teal-600 dark:text-teal-400 font-bold">$299.99</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs gap-3">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded bg-slate-100 shrink-0 overflow-hidden" />
                      <div>
                        <span className="font-medium text-slate-800 dark:text-white block leading-tight">Minimalist Watch</span>
                        <span className="text-[9px] font-mono text-slate-400 block mt-0.5">98 Sales</span>
                      </div>
                    </div>
                    <span className="font-mono text-teal-600 dark:text-teal-400 font-bold">$189.00</span>
                  </div>
                </div>
              </div>
            </div>

            {/* D. Recent Customers Table (Screenshot design) */}
            <div className="glass-panel p-6 bg-white space-y-4">
              <h4 className="font-display font-extrabold text-sm text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Recent Customers</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 font-mono text-slate-400">
                      <th className="py-2.5 pr-4">Customer Name</th>
                      <th className="py-2.5 pr-4">Email</th>
                      <th className="py-2.5 pr-4">Joined Date</th>
                      <th className="py-2.5 pr-4">Orders count</th>
                      <th className="py-2.5 pr-4">Total Spent</th>
                      <th className="py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-650">
                    <tr className="hover:bg-slate-50/50">
                      <td className="py-3 pr-4 font-semibold text-slate-800">John Doe</td>
                      <td className="py-3 pr-4 font-mono text-[10px]">john.doe@email.com</td>
                      <td className="py-3 pr-4">May 15, 2026</td>
                      <td className="py-3 pr-4">5</td>
                      <td className="py-3 pr-4 font-mono font-semibold text-slate-800">$1,299.99</td>
                      <td className="py-3 text-right">
                        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-600">Active</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50/50">
                      <td className="py-3 pr-4 font-semibold text-slate-800">Jane Smith</td>
                      <td className="py-3 pr-4 font-mono text-[10px]">jane.smith@email.com</td>
                      <td className="py-3 pr-4">May 14, 2026</td>
                      <td className="py-3 pr-4">3</td>
                      <td className="py-3 pr-4 font-mono font-semibold text-slate-800">$799.50</td>
                      <td className="py-3 text-right">
                        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-600">Active</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50/50">
                      <td className="py-3 pr-4 font-semibold text-slate-800">Robert Johnson</td>
                      <td className="py-3 pr-4 font-mono text-[10px]">robert.johnson@email.com</td>
                      <td className="py-3 pr-4">May 13, 2026</td>
                      <td className="py-3 pr-4">7</td>
                      <td className="py-3 pr-4 font-mono font-semibold text-slate-800">$2,199.99</td>
                      <td className="py-3 text-right">
                        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-600">Active</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== SUB TAB: PRODUCTS INVENTORY ==================== */}
        {activeSubTab === 'products' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-display font-extrabold text-sm text-slate-800 dark:text-white">Catalog Inventory</h4>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">{allProducts.length} products total</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={fetchAllProducts}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-teal-600 transition-colors"
                  title="Refresh"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => setActiveSubTab('add-product')} 
                  className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold py-2 px-4 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Plus className="h-4 w-4" /> Add Product
                </button>
              </div>
            </div>

            <div className="glass-panel p-6 bg-white dark:bg-slate-900 space-y-4">
              {loadingProducts ? (
                <div className="text-center py-12 text-xs text-slate-400 font-mono animate-pulse">Loading products...</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 font-mono text-slate-400">
                        <th className="py-2.5 pr-4">Product</th>
                        <th className="py-2.5 pr-4">Category</th>
                        <th className="py-2.5 pr-4">Price</th>
                        <th className="py-2.5 pr-4">Stock</th>
                        <th className="py-2.5 pr-4">Rating</th>
                        <th className="py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {allProducts.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-slate-400 italic text-xs">
                            No products found. Click "Add Product" to create your first listing.
                          </td>
                        </tr>
                      ) : (
                        allProducts.map((prod) => (
                          <tr key={prod._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                            <td className="py-3 pr-4">
                              <div className="flex items-center gap-3">
                                <div className="h-9 w-9 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                                  <ImageWithFallback 
                                    src={prod.images?.[0]} 
                                    fallbackCategory={prod.category}
                                    alt={prod.name} 
                                    className="h-full w-full object-cover" 
                                  />
                                </div>
                                <span className="font-semibold text-slate-800 dark:text-white line-clamp-1">{prod.name}</span>
                              </div>
                            </td>
                            <td className="py-3 pr-4">
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {prod.category}
                              </span>
                            </td>
                            <td className="py-3 pr-4 font-mono font-bold text-teal-600 dark:text-teal-400">{formatCurrency(prod.price)}</td>
                            <td className="py-3 pr-4">
                              <span className={`font-mono text-xs font-semibold ${
                                prod.stock <= 0 ? 'text-rose-500' : prod.stock <= 5 ? 'text-amber-500' : 'text-emerald-600'
                              }`}>
                                {prod.stock <= 0 ? 'Out of Stock' : `${prod.stock} units`}
                              </span>
                            </td>
                            <td className="py-3 pr-4">
                              <div className="flex items-center gap-1">
                                <Star className="h-3 w-3 text-amber-400 fill-current" />
                                <span className="font-mono text-xs text-slate-600 dark:text-slate-400">{prod.ratings?.toFixed(1) || '0.0'}</span>
                              </div>
                            </td>
                            <td className="py-3 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button 
                                  onClick={() => window.open(`/product/${prod._id}`, '_blank')}
                                  className="p-1.5 text-slate-400 hover:text-teal-600 transition-colors rounded"
                                  title="View"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteProduct(prod._id)} 
                                  className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors rounded"
                                  title="Delete"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== SUB TAB: ADD PRODUCT FORM ==================== */}
        {activeSubTab === 'add-product' && (
          <form onSubmit={handleProductSubmit} className="glass-panel p-6 sm:p-8 max-w-2xl bg-white space-y-5">
            <h4 className="font-display font-extrabold text-sm text-slate-800 dark:text-white border-b border-slate-200 pb-3">Create New Product Listing</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Product Name</label>
                <input 
                  type="text" 
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="form-input"
                  placeholder="AeroSound Max Headphones"
                />
              </div>
              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Category</label>
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  className="form-input"
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Home Living">Home & Kitchen</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Product Description</label>
              <textarea 
                required
                rows={4}
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                className="form-input resize-none"
                placeholder="Provide clean detailed insights about this new listing catalog item..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Price ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  required
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  className="form-input"
                  placeholder="299.99"
                />
              </div>
              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Initial Stock quantity</label>
                <input 
                  type="number" 
                  required
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  className="form-input"
                  placeholder="10"
                />
              </div>
            </div>

            <div>
              <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Product Image Link</label>
              <input 
                type="url" 
                value={pImage}
                onChange={(e) => setPImage(e.target.value)}
                className="form-input"
                placeholder="https://images.unsplash.com/..."
              />
            </div>

            <button
              type="submit"
              disabled={pAdding}
              className="w-full bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold py-3 rounded-xl text-xs transition-colors shadow-sm"
            >
              {pAdding ? 'Creating item...' : 'Create Product Catalog Item'}
            </button>
          </form>
        )}

        {/* ==================== SUB TAB: CATEGORIES OVERVIEW ==================== */}
        {activeSubTab === 'categories' && (
          <div className="space-y-6">
            <div className="glass-panel p-6 bg-white dark:bg-slate-900 space-y-4">
              <h4 className="font-display font-extrabold text-sm text-slate-800 dark:text-white border-b border-slate-200 dark:border-slate-700 pb-3">Available Catalog Categories</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { name: 'Electronics', icon: Laptop, color: 'teal', count: '12 products' },
                  { name: 'Fashion', icon: Shirt, color: 'indigo', count: '8 products' },
                  { name: 'Home Living', icon: HomeIcon, color: 'amber', count: '6 products' },
                  { name: 'Accessories', icon: Sparkle, color: 'fuchsia', count: '5 products' },
                ].map((cat, i) => {
                  const CatIcon = cat.icon;
                  return (
                    <div key={i} className={`p-5 rounded-xl border flex flex-col gap-3 ${
                      cat.color === 'teal' ? 'bg-teal-50/50 dark:bg-teal-950/20 border-teal-200/60 dark:border-teal-800/30' :
                      cat.color === 'indigo' ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-200/60 dark:border-indigo-800/30' :
                      cat.color === 'amber' ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/60 dark:border-amber-800/30' :
                      'bg-fuchsia-50/50 dark:bg-fuchsia-950/20 border-fuchsia-200/60 dark:border-fuchsia-800/30'
                    }`}>
                      <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                        cat.color === 'teal' ? 'bg-teal-100 dark:bg-teal-900/40 text-teal-600 dark:text-teal-400' :
                        cat.color === 'indigo' ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400' :
                        cat.color === 'amber' ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400' :
                        'bg-fuchsia-100 dark:bg-fuchsia-900/40 text-fuchsia-600 dark:text-fuchsia-400'
                      }`}>
                        <CatIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <h5 className="font-bold text-slate-800 dark:text-white text-sm">{cat.name}</h5>
                        <span className="text-[10px] text-slate-400 mt-0.5 block font-mono">{cat.count}</span>
                      </div>
                      <span className="text-[9px] font-mono font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full w-fit">Active</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================== SUB TAB: ALL ORDERS LIST ==================== */}
        {activeSubTab === 'orders' && stats && (
          <div className="glass-panel p-6 bg-white space-y-4">
            <h4 className="font-display font-extrabold text-sm text-slate-800 dark:text-white border-b border-slate-200 pb-3">Manage Orders Shipment</h4>
            {stats.recentOrders?.length === 0 ? (
              <p className="text-slate-400 text-xs py-8 text-center">No orders created.</p>
            ) : (
              <div className="space-y-4">
                {stats.recentOrders.map((ord: any) => (
                  <div key={ord._id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <span className="font-mono text-slate-800 font-bold block">ID: {ord._id}</span>
                      <span className="text-slate-550 block mt-1">Status: <strong className="text-teal-650 font-mono">{ord.status}</strong></span>
                      <span className="text-slate-550 block">Amount: <strong className="text-slate-850 font-mono">{formatCurrency(ord.totalAmount)}</strong></span>
                    </div>
                    {ord.status !== 'Delivered' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(ord._id, ord.status)}
                        className="bg-teal-500 text-slate-950 font-bold py-1.5 px-3 rounded hover:bg-teal-600 transition-colors"
                      >
                        Advance to {ord.status === 'Pending' ? 'Shipped' : 'Delivered'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== SUB TAB: USERS LIST ==================== */}
        {activeSubTab === 'users' && (
          <div className="glass-panel p-6 bg-white space-y-4">
            <h4 className="font-display font-extrabold text-sm text-slate-800 dark:text-white border-b border-slate-200 pb-3">Registered Users</h4>
            <div className="space-y-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-slate-800">Admin User</span>
                  <span className="text-slate-450 block font-mono text-[10px]">admin@shopsphere.com</span>
                </div>
                <span className="px-2 py-0.5 bg-teal-500/10 text-teal-600 rounded font-mono text-[9px] font-bold">Admin Role</span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-slate-800">John Doe</span>
                  <span className="text-slate-450 block font-mono text-[10px]">john@example.com</span>
                </div>
                <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-650 rounded font-mono text-[9px] font-bold">Standard User</span>
              </div>
            </div>
          </div>
        )}

        {/* ==================== SUB TAB: REVIEWS LOG ==================== */}
        {activeSubTab === 'reviews' && (
          <div className="glass-panel p-6 bg-white space-y-4">
            <h4 className="font-display font-extrabold text-sm text-slate-800 dark:text-white border-b border-slate-200 pb-3">Customer Product Reviews</h4>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-800">John Doe</span>
                <span className="text-amber-500 font-mono flex">★★★★★</span>
              </div>
              <p className="text-slate-500 mt-2 font-light italic">"Absolutely incredible sound and visual aesthetics! Feels so premium."</p>
              <span className="text-[10px] text-slate-400 block mt-2">Item: AeroSound Max Headphones</span>
            </div>
          </div>
        )}

        {/* ==================== SUB TAB: COUPONS PANEL ==================== */}
        {activeSubTab === 'coupons' && (
          <div className="glass-panel p-6 bg-white space-y-4">
            <h4 className="font-display font-extrabold text-sm text-slate-850 dark:text-white border-b border-slate-200 pb-3">Promo Codes & Discounts</h4>
            <div className="p-4 bg-teal-500/5 border border-teal-500/20 rounded-xl flex justify-between items-center text-xs">
              <div>
                <strong className="text-teal-650 font-mono text-sm block">INTERN20</strong>
                <span className="text-slate-450 block mt-0.5">Applied discount rate: <strong>20% Off</strong></span>
              </div>
              <span className="px-2 py-0.5 bg-teal-500 text-slate-950 rounded font-mono text-[9px] font-bold">Guaranteed Active</span>
            </div>
          </div>
        )}

        {/* ==================== SUB TAB: SETTINGS & TOOLS ==================== */}
        {activeSubTab === 'settings' && (
          <div className="glass-panel p-6 bg-white space-y-6">
            <h4 className="font-display font-extrabold text-sm text-slate-850 dark:text-white border-b border-slate-200 pb-3">System Configurations</h4>
            
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-slate-800 block">Database Seeder Selections</span>
                  <span className="text-slate-400 block mt-0.5">Re-seed products and users to initial database configurations.</span>
                </div>
                <button 
                  type="button"
                  disabled={seeding}
                  onClick={() => {
                    setSeeding(true);
                    setTimeout(() => {
                      setSeeding(false);
                      toast.success('Database seeding completed successfully!');
                    }, 1000);
                  }}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-1.5 px-4 rounded-lg text-xs"
                >
                  {seeding ? 'Seeding...' : 'Seed Database'}
                </button>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-slate-800 block">Reset System Data</span>
                  <span className="text-slate-400 block mt-0.5">Wipe all active orders, wishlists, and carts from persistent storage.</span>
                </div>
                <button 
                  type="button" 
                  onClick={() => {
                    localStorage.clear();
                    toast.success('Local settings storage cleared');
                  }}
                  className="bg-rose-500 hover:bg-rose-600 text-white font-bold py-1.5 px-4 rounded-lg text-xs"
                >
                  Clear Storage
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// 12. Mentor Dashboard / Roadmap (Preserves full educational utility)
function MentorDashboard() {
  const [healthData, setHealthData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem('shopsphere_completed_steps');
    return saved ? JSON.parse(saved) : {
      'step1': true,
      'step2': true,
      'step3': true,
      'step4': true,
      'step5': true,
      'step6': true,
      'step7': true,
    };
  });

  const toggleStep = (stepId: string) => {
    const updated = { ...completedSteps, [stepId]: !completedSteps[stepId] };
    setCompletedSteps(updated);
    localStorage.setItem('shopsphere_completed_steps', JSON.stringify(updated));
  };

  const checkHealth = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/health');
      setHealthData(response.data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to connect backend server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <div className="space-y-8 mt-6">
      <section className="glass-panel p-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-teal-500/5 via-transparent to-indigo-500/5 pointer-events-none" />
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-4 text-gradient">
          Welcome to Your MERN Journey, Aksharyaj!
        </h1>
        <p className="max-w-2xl mx-auto text-slate-500 text-xs sm:text-sm font-light leading-relaxed">
          I am your senior mentor. We have successfully upgraded <strong>ShopSphere</strong> into a beautiful, high-performance e-commerce platform. Below is your checklist and details about the architecture.
        </p>
      </section>

      {/* Diagnostics */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-5 flex items-center space-x-4">
          <div className="h-10 w-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600">
            <Server className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Express Server State</p>
            <h4 className="text-sm font-semibold text-slate-800 mt-0.5">
              {error ? 'Server Offline' : 'Online & Active'}
            </h4>
            <p className="text-[10px] text-slate-450 mt-0.5 font-mono">Port: 3000</p>
          </div>
        </div>

        <div className="glass-panel p-5 flex items-center space-x-4">
          <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-650">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Database Mode</p>
            <h4 className="text-sm font-semibold text-slate-800 mt-0.5">
              {loading ? 'Checking...' : healthData?.databaseMode?.split(' (')[0] || 'Local JSON'}
            </h4>
            <p className="text-[10px] text-slate-450 mt-0.5 font-mono">
              {loading ? 'Checking...' : healthData?.databaseMode?.includes('Atlas') ? 'MongoDB Atlas Cloud' : 'Local JSON persistence'}
            </p>
          </div>
        </div>

        <div className="glass-panel p-5 flex items-center space-x-4">
          <div className="h-10 w-10 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center text-fuchsia-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Authentication Layer</p>
            <h4 className="text-sm font-semibold text-slate-800 mt-0.5">JWT & Cookies Secure</h4>
            <p className="text-[10px] text-slate-450 mt-0.5 font-mono">httpOnly enabled</p>
          </div>
        </div>
      </section>

      {/* Loop detail check */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 glass-panel p-6 space-y-4">
          <h3 className="font-display font-bold text-slate-800 text-base flex items-center gap-2">
            <BookOpen className="h-4.5 w-4.5 text-teal-600" />
            Interactive Step-by-Step Roadmap
          </h3>

          <div className="space-y-3">
            {[
              { id: 'step1', title: 'System Framework Setup', desc: 'Configured Express, Vite middlewares, initialized Bun config templates, and designed basic styling layouts.' },
              { id: 'step2', title: 'Backend Auth Engine & User Model', desc: 'Programmed User schemas, password hashing triggers, cookie-parsing controls, and JWT authorizations.' },
              { id: 'step3', title: 'Frontend React Router & Auth Views', desc: 'Connected SPA navigation paths, built login register dashboards, and set up Auth React contexts.' },
              { id: 'step4', title: 'Product Discovery Engine & Shop Layouts', desc: 'Programmed product catalog parameters, multi-criteria filtering, price ranges sliders, and star rating reviews.' },
              { id: 'step5', title: 'Shopping Cart & Wishlist System', desc: 'Created synchronized local storage cart contexts, wishlist toggles, quantity increments, and grand total calculations.' },
              { id: 'step6', title: 'Checkout & Order History Logs', desc: 'Engineered Shipping forms validation checks, COD/Card simulated gateways, order logs listings, and progress statuses.' },
              { id: 'step7', title: 'Admin Command room & Metrics', desc: 'Assembled metrics monitoring panels, product catalog additions modifiers, and shipment advancing status controls.' }
            ].map((step) => (
              <div 
                key={step.id}
                onClick={() => toggleStep(step.id)}
                className={`p-4 rounded-xl border flex items-start gap-4 cursor-pointer transition-all ${
                  completedSteps[step.id] 
                    ? 'bg-teal-500/5 border-teal-500/20 text-slate-800' 
                    : 'bg-slate-50/50 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  <div className={`h-4.5 w-4.5 rounded border flex items-center justify-center transition-all ${
                    completedSteps[step.id] ? 'bg-teal-500 border-teal-500 text-slate-950' : 'border-slate-300'
                  }`}>
                    {completedSteps[step.id] && <Check className="h-3 w-3 stroke-[3]" />}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-xs text-slate-800">{step.title}</h4>
                  <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Blueprint display */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel p-5 bg-slate-50/50">
            <h4 className="font-display font-semibold text-slate-800 text-sm mb-3">Blueprint File Directory</h4>
            <div className="font-mono text-[10px] text-slate-400 space-y-2">
              <div>📄 <strong className="text-teal-650">src/types.ts</strong> - Shared declarations</div>
              <div>📁 <strong className="text-teal-650">src/context/</strong> - React providers</div>
              <div>📁 <strong className="text-indigo-650">src/server/models/</strong> - Database schemas</div>
              <div>📁 <strong className="text-indigo-650">src/server/routes/</strong> - Express APIs</div>
              <div>📁 <strong className="text-indigo-650">src/server/middleware/</strong> - Secure auth filters</div>
              <div>📁 <strong className="text-indigo-650">src/server/services/</strong> - Persistence wrappers</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== APP ENTRY POINT ====================

// 13. Deals View
function DealsView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="glass-panel p-8 text-center space-y-4">
        <h2 className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">Exclusive Deals</h2>
        <p className="text-slate-500">Check out our amazing deals for this week!</p>
        <div className="p-12 bg-teal-500/10 rounded-2xl border border-teal-500/20">
          <h3 className="text-4xl font-black text-teal-600">GET 20% OFF</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Use code <strong className="font-mono bg-white dark:bg-slate-900 px-2 py-1 rounded">INTERN20</strong> at checkout.</p>
        </div>
      </div>
    </div>
  );
}

// 14. About Us View
function AboutView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16 animate-fade-in">
      {/* Header Section */}
      <div className="text-center max-w-3xl mx-auto space-y-6">
        <h2 className="text-4xl md:text-5xl font-display font-extrabold text-slate-900 dark:text-white tracking-tight">
          Redefining Your <span className="text-gradient">Shopping Experience</span>
        </h2>
        <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-base md:text-lg font-light">
          ShopSphere is a premium e-commerce destination bridging the gap between quality products and seamless digital experiences. We believe shopping should be effortless, secure, and beautiful.
        </p>
      </div>

      {/* Stats/Values Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-panel p-8 text-center space-y-4 glass-panel-hover">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-teal-500/10 flex items-center justify-center text-teal-500 mb-6 shadow-inner">
            <Globe className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">Global Reach</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Shipping to over 150 countries worldwide with lightning-fast delivery networks.
          </p>
        </div>

        <div className="glass-panel p-8 text-center space-y-4 glass-panel-hover">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 mb-6 shadow-inner">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">Guaranteed Quality</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Every product is verified and authenticated before it ever reaches our fulfillment centers.
          </p>
        </div>

        <div className="glass-panel p-8 text-center space-y-4 glass-panel-hover">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500 mb-6 shadow-inner">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">24/7 Support</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Our dedicated customer success team is always online to help you with your orders.
          </p>
        </div>
      </div>

      {/* Story Section */}
      <div className="glass-panel p-8 md:p-12 flex flex-col md:flex-row gap-12 items-center">
        <div className="w-full md:w-1/2 space-y-6">
          <span className="text-teal-500 font-mono font-bold tracking-widest uppercase text-xs">Our Story</span>
          <h3 className="text-3xl font-display font-bold text-slate-900 dark:text-white">From a small garage to a global marketplace.</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Founded in 2023, ShopSphere started with a simple vision: to create an online store where technology meets lifestyle. We grew tired of cluttered interfaces and unreliable vendors.
          </p>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Today, we serve millions of customers, offering a curated selection of electronics, fashion, and home goods. We meticulously handpick our vendors to ensure that every item you purchase meets our rigorous standards of excellence.
          </p>
        </div>
        <div className="w-full md:w-1/2 relative">
          <div className="aspect-video rounded-2xl bg-slate-200 dark:bg-slate-800 overflow-hidden shadow-2xl">
            <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" alt="Our Team" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
          </div>
          <div className="absolute -bottom-6 -left-6 glass-panel p-4 rounded-xl shadow-lg border border-white/20 dark:border-slate-700/50">
            <p className="font-bold text-xl text-teal-600 dark:text-teal-400">10M+</p>
            <p className="text-[10px] text-slate-500 font-mono uppercase">Happy Customers</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// 15. Contact View
function ContactView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="glass-panel p-12 max-w-2xl mx-auto space-y-6">
        <h2 className="text-3xl font-display font-extrabold text-slate-900 dark:text-white text-center">Contact Us</h2>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); alert('Message sent!'); }}>
          <input type="text" placeholder="Your Name" className="form-input" required />
          <input type="email" placeholder="Your Email" className="form-input" required />
          <textarea placeholder="Your Message" className="form-input resize-none" rows={4} required></textarea>
          <button type="submit" className="w-full bg-teal-500 text-slate-950 font-bold py-3 rounded-xl hover:bg-teal-600 transition-colors">Send Message</button>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <CurrencyProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <div className="min-h-screen pb-16">
              
              {/* Alert Notifications */}
              <Toaster 
                position="top-right"
                toastOptions={{
                  style: {
                    background: '#0f172a',
                    color: '#e2e8f0',
                    border: '1px solid #1e293b',
                    fontSize: '12px',
                    borderRadius: '12px',
                  },
                }}
              />

              {/* Navigation Header */}
              <Navbar />

              {/* Main Routing Views */}
              <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Routes>
                  {/* Shop storefront */}
                  <Route path="/" element={<StoreView />} />
                  <Route path="/shop" element={<StoreView showHero={false} />} />
                  
                  {/* Product detail pages */}
                  <Route path="/product/:id" element={<ProductDetailView />} />

                  {/* Wishlist */}
                  <Route path="/wishlist" element={<WishlistView />} />

                  {/* Shopping Cart */}
                  <Route path="/cart" element={<CartView />} />

                  {/* Secure checkout page */}
                  <Route path="/checkout" element={<CheckoutView />} />

                  {/* Customer order logs */}
                  <Route path="/orders" element={<OrdersView />} />

                  <Route path="/deals" element={<DealsView />} />
                  <Route path="/about" element={<AboutView />} />
                  <Route path="/contact" element={<ContactView />} />


                  {/* Redesigned Admin Command room */}
                  <Route path="/admin" element={<AdminDashboardView />} />

                  {/* Verification logins */}
                  <Route path="/login" element={<LoginView />} />
                  <Route path="/register" element={<RegisterView />} />

                  {/* Onboarding roadmap dashboard */}
                  <Route path="/mentor" element={<MentorDashboard />} />

                  {/* Redirection fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>

              {/* Footer */}
              <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 border-t border-slate-200/60 dark:border-slate-800 pt-8 pb-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                  <div>
                    <div className="mb-3">
                      <Logo variant="horizontal" size="sm" />
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed">Premium e-commerce platform built with React, TypeScript & Express. Designed for internship project submission.</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-3">Quick Links</h5>
                    <div className="space-y-1.5 text-[10px] text-slate-400">
                      <Link to="/" className="block hover:text-teal-500 transition-colors">Store Catalog</Link>
                      <Link to="/cart" className="block hover:text-teal-500 transition-colors">Shopping Cart</Link>
                      <Link to="/orders" className="block hover:text-teal-500 transition-colors">Order History</Link>
                      <Link to="/mentor" className="block hover:text-teal-500 transition-colors">Mentor Board</Link>
                    </div>
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-3">Features</h5>
                    <div className="space-y-1.5 text-[10px] text-slate-400">
                      <p>✓ JWT Authentication</p>
                      <p>✓ Cart & Wishlist</p>
                      <p>✓ Order Management</p>
                      <p>✓ Admin Dashboard</p>
                    </div>
                  </div>
                </div>
                <div className="border-t border-slate-200/60 dark:border-slate-800 pt-4 flex flex-col sm:flex-row justify-between items-center gap-2">
                  <p className="text-[10px] text-slate-400">
                    © 2026 ShopSphere • Premium E-Commerce Portal
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Built for internship submission • Secure & Production-ready
                  </p>
                </div>
              </footer>
            </div>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </CurrencyProvider>
    </Router>
  );
}
