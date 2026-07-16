import React, { createContext, useState, useEffect, useContext } from 'react';
import { apiFetch } from '../utils/api';
import { useAuth } from './AuthContext';

interface WishlistContextType {
  wishlistIds: number[];
  loading: boolean;
  toggleWishlist: (productId: number) => Promise<boolean>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token } = useAuth();
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshWishlist = async () => {
    if (!token || user?.role !== 'Customer') {
      setWishlistIds([]);
      setLoading(false);
      return;
    }
    try {
      const data = await apiFetch('/wishlists');
      // data is an array of WishlistItems
      setWishlistIds(data.map((item: any) => item.productId));
    } catch (err) {
      console.error("İstek listesi yüklenemedi", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshWishlist();
  }, [token, user]);

  const toggleWishlist = async (productId: number): Promise<boolean> => {
    if (!token || !user) {
      // Need to be logged in
      return false;
    }
    
    // Optimistic UI update
    const isWishedCurrently = wishlistIds.includes(productId);
    setWishlistIds(prev => 
      isWishedCurrently ? prev.filter(id => id !== productId) : [...prev, productId]
    );

    try {
      const response = await apiFetch(`/wishlists/toggle/${productId}`, { method: 'POST' });
      // response.isWished contains the actual state
      if (response.isWished !== !isWishedCurrently) {
         // Sync if it differs from our optimistic update
         refreshWishlist();
      }
      return true;
    } catch (err) {
      console.error("İstek listesi güncellenirken hata oluştu", err);
      // Revert optimistic update
      setWishlistIds(prev => 
        isWishedCurrently ? [...prev, productId] : prev.filter(id => id !== productId)
      );
      return false;
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlistIds, loading, toggleWishlist, refreshWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist bir WishlistProvider içerisinde kullanılmalıdır.');
  }
  return context;
};
