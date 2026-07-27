import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { CartItem, Product } from '../types';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: CartItem[];
  loading: boolean;
  addToCart: (product: Product, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Fetch cart on load or when user changes
  useEffect(() => {
    const fetchCart = async () => {
      setLoading(true);
      if (user) {
        try {
          const response = await axios.get<CartItem[]>('/api/cart');
          setCart(response.data);
        } catch (error) {
          console.error('Error fetching cart:', error);
        }
      } else {
        // Guest cart from localStorage
        const savedCart = localStorage.getItem('shopsphere_guest_cart');
        if (savedCart) {
          setCart(JSON.parse(savedCart));
        } else {
          setCart([]);
        }
      }
      setLoading(false);
    };

    fetchCart();
  }, [user]);

  // Sync guest cart when cart state changes
  useEffect(() => {
    if (!user) {
      localStorage.setItem('shopsphere_guest_cart', JSON.stringify(cart));
    }
  }, [cart, user]);

  const addToCart = async (product: Product, quantity: number) => {
    if (user) {
      try {
        const response = await axios.post<CartItem[]>('/api/cart/add', {
          productId: product._id,
          quantity,
        });
        setCart(response.data);
      } catch (error) {
        console.error('Error adding to cart:', error);
      }
    } else {
      setCart((prev) => {
        const existing = prev.find((item) => item.product._id === product._id);
        if (existing) {
          const newQty = quantity;
          if (newQty <= 0) {
            return prev.filter((item) => item.product._id !== product._id);
          }
          return prev.map((item) =>
            item.product._id === product._id ? { ...item, quantity: newQty } : item
          );
        } else if (quantity > 0) {
          return [...prev, { product, quantity }];
        }
        return prev;
      });
    }
  };

  const removeFromCart = async (productId: string) => {
    if (user) {
      try {
        const response = await axios.post<CartItem[]>('/api/cart/remove', { productId });
        setCart(response.data);
      } catch (error) {
        console.error('Error removing from cart:', error);
      }
    } else {
      setCart((prev) => prev.filter((item) => item.product._id !== productId));
    }
  };

  const clearCart = async () => {
    if (user) {
      try {
        const response = await axios.post<CartItem[]>('/api/cart/clear');
        setCart(response.data);
      } catch (error) {
        console.error('Error clearing cart:', error);
      }
    } else {
      setCart([]);
      localStorage.removeItem('shopsphere_guest_cart');
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = parseFloat(
    cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0).toFixed(2)
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
