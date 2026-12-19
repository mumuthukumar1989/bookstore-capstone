import React, { createContext, useContext, useEffect, useState } from 'react';
import { CartResponse } from '../types';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: CartResponse | null;
  totalItems: number;
  subtotal: number;
  isLoading: boolean;
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  addToCart: (bookId: string, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, openAuthModal } = useAuth();
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState<boolean>(false);

  const openCartDrawer = () => setIsCartDrawerOpen(true);
  const closeCartDrawer = () => setIsCartDrawerOpen(false);

  const refreshCart = async () => {
    if (!isAuthenticated) {
      setCart(null);
      return;
    }
    try {
      setIsLoading(true);
      const data = await api.cart.get();
      setCart(data);
    } catch (err) {
      console.error('Failed to load cart:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshCart();
    } else {
      setCart(null);
    }
  }, [isAuthenticated]);

  const addToCart = async (bookId: string, quantity = 1) => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    try {
      setIsLoading(true);
      const updatedCart = await api.cart.addItem(bookId, quantity);
      setCart(updatedCart);
      openCartDrawer();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add item to basket');
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    try {
      setIsLoading(true);
      const updatedCart = await api.cart.updateQuantity(itemId, quantity);
      setCart(updatedCart);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update quantity');
    } finally {
      setIsLoading(false);
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      setIsLoading(true);
      const updatedCart = await api.cart.removeItem(itemId);
      setCart(updatedCart);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to remove item');
    } finally {
      setIsLoading(false);
    }
  };

  const clearCart = async () => {
    try {
      setIsLoading(true);
      await api.cart.clear();
      setCart({
        items: [],
        summary: {
          totalItems: 0,
          subtotal: 0,
          shippingFee: 0,
          freeShippingThreshold: 35,
          amountForFreeShipping: 35,
          estimatedTax: 0,
          estimatedTotal: 0,
        },
      });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to clear cart');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        totalItems: cart?.summary.totalItems || 0,
        subtotal: cart?.summary.subtotal || 0,
        isLoading,
        isCartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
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
