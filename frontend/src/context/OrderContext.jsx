import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '../api/apiService';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const OrderContext = createContext({
  orders: [],
  loading: true,
  error: null,
  createOrder: () => {},
  verifyEsewaPayment: () => {},
  updateOrderStatus: () => {},
  getOrdersByUser: () => [],
  getOrdersByDriver: () => [],
  getActiveOrders: () => [],
});

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};

export const OrderProvider = ({ children }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchOrders = async () => {
      if (!user?.id) {
        if (isMounted) setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const result = await apiService.get(`/orders/user/${user.id}`, localStorage.getItem('token'));
        if (isMounted) setOrders(result.data || []);
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load orders');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const createOrder = async (orderData) => {
    console.log('=== createOrder called ===');
    console.log('Received orderData:', orderData);
    console.log('Current user:', user);
    
    if (!orderData || !orderData.items) {
      throw new Error('Invalid order data: items are required');
    }

    // Validate that all items have an id
    const invalidItems = orderData.items.filter(item => !item.id);
    if (invalidItems.length > 0) {
      console.error('Items missing IDs:', invalidItems);
      throw new Error('Some items are missing product IDs');
    }

    // Ensure userId is a number, not "guest"
    const validUserId = orderData.userId && orderData.userId !== 'guest' 
      ? orderData.userId 
      : (user?.id || null);
    
    if (!validUserId) {
      throw new Error('User must be logged in to place an order');
    }

    setLoading(true);
    setError(null);
    try {
      const orderRequest = {
        userId: validUserId,
        foodItemIds: orderData.items.map(item => item.id), // Fixed: changed foodIds to foodItemIds
        quantities: orderData.items.map(item => item.quantity),
        amount: orderData.amount,
        paymentMethod: orderData.paymentMethod,
        specialInstructions: orderData.specialInstructions || '',
        deliveryLocation: orderData.deliveryLocation || user?.address || 'Not specified',
        deliveryPhone: orderData.deliveryPhone || user?.phone || '',
        deliveryCoordinates: orderData.deliveryCoordinates || '[27.7172, 85.3240]',
        transactionUuid: orderData.transactionUuid || null,
      };
      console.log('Order request being sent to backend:', orderRequest);
      console.log('userId type:', typeof orderRequest.userId, 'value:', orderRequest.userId);
      console.log('foodItemIds:', orderRequest.foodItemIds);
      console.log('foodItemIds types:', orderRequest.foodItemIds.map(id => typeof id));
      console.log('quantities:', orderRequest.quantities);
      console.log('All required fields present:', {
        userId: !!orderRequest.userId,
        foodItemIds: !!orderRequest.foodItemIds && orderRequest.foodItemIds.length > 0,
        quantities: !!orderRequest.quantities && orderRequest.quantities.length > 0,
        amount: !!orderRequest.amount,
        paymentMethod: !!orderRequest.paymentMethod,
        deliveryLocation: !!orderRequest.deliveryLocation,
        deliveryPhone: !!orderRequest.deliveryPhone
      });
      
      const response = await apiService.post('/orders/place', orderRequest, localStorage.getItem('token'));
      console.log('Order response:', response);
      const order = response.data;
      setOrders(prev => [order, ...prev.filter(o => o.id !== order.id)]);
      toast.success('Order placed successfully!', {
        position: 'top-right',
        autoClose: 2000,
      });
      return order;
    } catch (err) {
      console.error('=== Order creation failed ===');
      console.error('Error:', err);
      const errorMsg = err.message || 'Failed to place order';
      setError(errorMsg);
      toast.error(errorMsg, {
        position: 'top-right',
        autoClose: 3000,
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const verifyEsewaPayment = async (transactionUuid, amount) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.verifyEsewaPayment(transactionUuid, amount);
      if (response.status === 'success') {
        const updatedOrder = response.data;
        setOrders(prev => prev.map(order => order.id === updatedOrder.id ? updatedOrder : order));
      }
      return response;
    } catch (err) {
      setError(err.message || 'Failed to verify payment');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = (orderId, status, additionalData = {}) => {
    if (!['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled'].includes(status)) {
      throw new Error('Invalid order status');
    }

    setOrders(prev =>
      prev.map(order =>
        order.id === orderId
          ? { ...order, status, ...additionalData, updatedAt: new Date().toISOString() }
          : order
      )
    );
  };

  const getOrdersByUser = (userId) => {
    return orders.filter(order => order.userId === userId);
  };

  const getOrdersByDriver = (driverId) => {
    return orders.filter(order => order.deliveryInfo?.driverId === driverId);
  };

  const getActiveOrders = () => {
    return orders.filter(order =>
      ['pending', 'confirmed', 'preparing', 'ready', 'picked_up'].includes(order.status)
    );
  };

  const value = {
    orders,
    createOrder,
    verifyEsewaPayment,
    updateOrderStatus,
    getOrdersByUser,
    getOrdersByDriver,
    getActiveOrders,
    loading,
    error,
  };

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
};