import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

interface WishlistContextType {
  wishlist: string[];
  loading: boolean;
  toggleWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchWishlist = async () => {
      setLoading(true);
      if (user) {
        try {
          const response = await axios.get<string[]>('/api/cart/wishlist');
          setWishlist(response.data);
        } catch (error) {
          console.error('Error fetching wishlist:', error);
        }
      } else {
        const saved = localStorage.getItem('shopsphere_guest_wishlist');
        if (saved) {
          setWishlist(JSON.parse(saved));
        } else {
          setWishlist([]);
        }
      }
      setLoading(false);
    };

    fetchWishlist();
  }, [user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem('shopsphere_guest_wishlist', JSON.stringify(wishlist));
    }
  }, [wishlist, user]);

  const toggleWishlist = async (productId: string) => {
    if (user) {
      try {
        const response = await axios.post<string[]>('/api/cart/wishlist/toggle', { productId });
        setWishlist(response.data);
      } catch (error) {
        console.error('Error toggling wishlist:', error);
      }
    } else {
      setWishlist((prev) => {
        const index = prev.indexOf(productId);
        if (index !== -1) {
          return prev.filter((id) => id !== productId);
        } else {
          return [...prev, productId];
        }
      });
    }
  };

  const isInWishlist = (productId: string) => {
    return wishlist.includes(productId);
  };

  return (
    <WishlistContext.Provider value={{ wishlist, loading, toggleWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
