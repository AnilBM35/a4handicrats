import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { apiService } from '../api/apiService';
import imagePathService from '../services/imageLocation/imagePath';
import { toast } from 'react-toastify';
import { useAuth } from './AuthContext';

const CartContext = createContext(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]); // Array of cart item IDs


  // Use AuthContext for reactive user state
  const { user, token, isAuthenticated } = useAuth();

  // Ensure userId is a valid number
  const userId = user?.id && !isNaN(Number(user.id)) ? Number(user.id) : null;

  // Fetch cart items when user logs in, clear when logs out
  useEffect(() => {
    const fetchCartItems = async () => {
      // If no user is authenticated, clear the cart
      if (!isAuthenticated || !userId) {
        setCartItems([]);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const result = await apiService.getCartItems(userId, token);
        setCartItems(result || []);
      } catch (err) {
        console.error('Failed to load cart:', err);
        setError(err.message || 'Failed to load cart');
        setCartItems([]); // Clear cart on error
      } finally {
        setLoading(false);
      }
    };
    fetchCartItems();
  }, [userId, token, isAuthenticated]); // Watch for authentication changes

  // Update selectedItems when cartItems changes (auto-select new items)
  useEffect(() => {
    if (cartItems.length > 0) {
      // Keep existing selections that are still in the cart, and add new items
      const currentIds = cartItems.map(item => item.id);
      setSelectedItems(prev => {
        const stillInCart = prev.filter(id => currentIds.includes(id));
        // If it's a fresh fetch or reset, maybe select all? 
        // For now, let's just ensure we don't have dangling IDs.
        // If selectedItems was empty, we select all initially.
        if (prev.length === 0 && cartItems.length > 0) return currentIds;
        return stillInCart;
      });
    } else {
      setSelectedItems([]);
    }
  }, [cartItems]);

  const syncCartWithAPI = async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const result = await apiService.getCartItems(userId, token);
      setCartItems(result || []);
    } catch (err) {
      setError(err.message || 'Failed to sync cart');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (item, quantity = 1) => {
    // Check if user is authenticated (page-level already handles redirect)
    if (!isAuthenticated || !userId) {
      setError('Please login to add items to cart');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // Extract quantity from item if passed as object, otherwise use parameter
      const actualQuantity = item.quantity || quantity;
      const itemWithImage = {
        ...item,
        imageUrl: item.imagePath ? imagePathService.getImageUrl(item.imagePath) :
          item.image ? imagePathService.getImageUrl(item.image) : null,
        quantity: actualQuantity,
      };
      const size = item.selectedSize || item.size || null;
      console.log('Adding item with foodId:', item.id, 'size:', size, 'quantity:', actualQuantity);
      const response = await apiService.addToCart(userId, item.id, actualQuantity, size, token);
      if (response.status === 'success') {
        await syncCartWithAPI();
        toast.success('Item added to cart successfully!', {
          position: 'top-right',
          autoClose: 2000,
        });
      } else {
        throw new Error(response.message || 'Failed to add item');
      }
    } catch (err) {
      const errorMsg = err.message || 'Failed to add item to cart';
      setError(errorMsg);
      toast.error(errorMsg, {
        position: 'top-right',
        autoClose: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (cartItemId) => {
    if (!isAuthenticated || !userId) {
      setError('User not authenticated');
      toast.error('Please login to manage cart items', {
        position: 'top-right',
        autoClose: 3000,
      });
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await apiService.deleteCartItem(cartItemId, token);
      await syncCartWithAPI();
      toast.success('Item removed from cart', {
        position: 'top-right',
        autoClose: 2000,
      });
    } catch (err) {
      const errorMsg = err.message || 'Failed to remove item from cart';
      setError(errorMsg);
      toast.error(errorMsg, {
        position: 'top-right',
        autoClose: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    if (!isAuthenticated || !userId) {
      setError('User not authenticated');
      toast.error('Please login to manage cart items', {
        position: 'top-right',
        autoClose: 3000,
      });
      return;
    }
    if (quantity <= 0) {
      await removeFromCart(cartItemId);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const currentItem = cartItems.find(item => item.id === cartItemId);
      if (quantity > (currentItem?.quantity || 0)) {
        await apiService.increaseCartQuantity(cartItemId, token);
      } else {
        await apiService.decreaseCartQuantity(cartItemId, token);
      }
      await syncCartWithAPI();
      toast.success('Cart updated successfully', {
        position: 'top-right',
        autoClose: 1500,
      });
    } catch (err) {
      const errorMsg = err.message || 'Failed to update quantity';
      setError(errorMsg);

      // Better error handling for stock-related errors
      if (errorMsg.includes('available in stock') || errorMsg.includes('out of stock') || errorMsg.includes('Only')) {
        // It's a stock limitation error - show as warning
        toast.warning(errorMsg, {
          position: 'top-right',
          autoClose: 4000,
        });
      } else {
        // Other errors
        toast.error(errorMsg, {
          position: 'top-right',
          autoClose: 3000,
        });
      }

      // Refresh cart to show correct quantities
      await syncCartWithAPI();
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated || !userId) {
      setError('User not authenticated');
      toast.error('Please login to manage cart', {
        position: 'top-right',
        autoClose: 3000,
      });
      return;
    }
    setLoading(true);
    setError(null);
    try {
      console.log('Clearing cart for user:', userId);
      await apiService.clearCart(userId, token);
      setCartItems([]);
      setSelectedItems([]);
      console.log('Cart cleared successfully');
    } catch (err) {
      console.error('Failed to clear cart:', err);
      const errorMsg = err.message || 'Failed to clear cart';
      setError(errorMsg);
      toast.error(errorMsg, {
        position: 'top-right',
        autoClose: 3000,
      });
      throw err; // Re-throw to allow calling code to handle
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (id) => {
    setSelectedItems(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const selectAll = () => {
    setSelectedItems(cartItems.map(item => item.id));
  };

  const deselectAll = () => {
    setSelectedItems([]);
  };

  const getSelectedCartItems = useMemo(() => {
    return cartItems.filter(item => selectedItems.includes(item.id));
  }, [cartItems, selectedItems]);

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + (item.quantity || 0), 0);
  };

  const getTotalPrice = () => {
    // Only calculate for selected items
    return getSelectedCartItems.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 0)), 0);
  };

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    toggleSelection,
    selectAll,
    deselectAll,
    selectedItems,
    getSelectedCartItems,
    getTotalItems,
    getTotalPrice,
    isCartOpen,
    setIsCartOpen,
    loading,
    error,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};