import { API_CONFIG } from './apiConfig';

const handleResponse = async (response) => {
  const contentType = response.headers.get('content-type');
  let errorMessage = 'Something went wrong';

  console.log('Response status:', response.status);
  console.log('Response headers:', Object.fromEntries(response.headers.entries()));

  if (!response.ok) {
    if (contentType && contentType.includes('application/json')) {
      const error = await response.json().catch(() => ({}));
      errorMessage = error.message || JSON.stringify(error) || errorMessage;
    } else {
      errorMessage = await response.text().catch(() => '') || errorMessage;
    }
    console.error(`API error: ${response.status} - ${errorMessage} - URL: ${response.url}`);
    throw new Error(errorMessage);
  }

  if (contentType && contentType.includes('application/json')) {
    const result = await response.json().catch(() => ({}));
    console.log('API response:', result);
    if (result.status !== 'success' && response.status !== 204) {
      throw new Error(result.message || 'Operation failed');
    }
    return result;
  }

  const text = await response.text().catch(() => '');
  console.warn('Unexpected non-JSON response:', text);
  return { status: 'success', message: text || 'Operation successful' };
};

export const apiService = {
  async register(userData) {
    console.log('Register request:', userData);
    if (userData instanceof FormData) {
      return this.postMultipart('/register', userData);
    }
    const response = await fetch(`${API_CONFIG.BASE_URL}/register`, {
      method: 'POST',
      headers: API_CONFIG.HEADERS,
      body: JSON.stringify(userData),
    });
    return handleResponse(response);
  },

  async verifyOtp(otpData) {
    console.log('Verify OTP request:', otpData);
    const response = await fetch(`${API_CONFIG.BASE_URL}/verify-otp`, {
      method: 'POST',
      headers: API_CONFIG.HEADERS,
      body: JSON.stringify(otpData),
    });
    return handleResponse(response);
  },

  async login(credentials) {
    console.log('Login request:', credentials);
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/login`, {
        method: 'POST',
        headers: API_CONFIG.HEADERS,
        body: JSON.stringify(credentials),
      });
      return handleResponse(response);
    } catch (err) {
      console.error('Fetch error:', err.message, 'URL:', `${API_CONFIG.BASE_URL}/login`);
      throw err;
    }
  },

  async forgotPassword(email) {
    console.log('Forgot password request:', { email });
    const response = await fetch(`${API_CONFIG.BASE_URL}/forgot-password`, {
      method: 'POST',
      headers: API_CONFIG.HEADERS,
      body: JSON.stringify({ email }),
    });
    const result = await handleResponse(response);
    return { message: result.message };
  },

  async resetPassword(resetData) {
    console.log('Reset password request:', resetData);
    const response = await fetch(`${API_CONFIG.BASE_URL}/reset-password`, {
      method: 'POST',
      headers: API_CONFIG.HEADERS,
      body: JSON.stringify(resetData),
    });
    const result = await handleResponse(response);
    return { message: result.message };
  },

  async get(endpoint, token = null) {
    console.log(`GET request: ${endpoint}`);
    const headers = {
      ...API_CONFIG.HEADERS,
      ...(token && { Authorization: `Bearer ${token}` }),
    };
    console.log('Request headers:', headers);
    const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
      method: 'GET',
      headers,
    });
    return handleResponse(response);
  },

  async post(endpoint, data, token = null) {
    console.log(`POST request: ${endpoint}`, data);
    console.log('Request body JSON:', JSON.stringify(data, null, 2));
    const headers = {
      ...API_CONFIG.HEADERS,
      ...(token && { Authorization: `Bearer ${token}` }),
    };
    const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  async postMultipart(endpoint, formData, token = null) {
    console.log(`Multipart POST request: ${endpoint}`, formData);
    const headers = {
      ...(token && { Authorization: `Bearer ${token}` }), // Omit Content-Type for multipart
    };
    const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: formData,
    });
    return handleResponse(response);
  },

  async patchMultipart(endpoint, formData, token = null) {
    console.log(`Multipart PATCH request: ${endpoint}`, formData);
    const headers = {
      ...(token && { Authorization: `Bearer ${token}` }), // Omit Content-Type for multipart
    };
    const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
      method: 'PATCH',
      headers,
      body: formData,
    });
    return handleResponse(response);
  },

  async put(endpoint, data, token = null) {
    console.log(`PUT request: ${endpoint}`, data);
    const headers = {
      ...API_CONFIG.HEADERS,
      ...(token && { Authorization: `Bearer ${token}` }),
    };
    const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  async delete(endpoint, token = null) {
    console.log(`DELETE request: ${endpoint}`);
    const headers = {
      ...API_CONFIG.HEADERS,
      ...(token && { Authorization: `Bearer ${token}` }),
    };
    const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers,
    });
    return handleResponse(response);
  },

  async getProductsById(id, params = {}, token = null) {
    const queryString = new URLSearchParams({ userId: id, ...params }).toString();
    const endpoint = `/food/list/by-user${queryString ? `?${queryString}` : ''}`;
    const tokenFromStorage = localStorage.getItem('token');
    console.log(`Requesting: ${API_CONFIG.BASE_URL}${endpoint} with token: ${tokenFromStorage}`);
    const result = await this.get(endpoint, tokenFromStorage);
    return result.data;
  },

  async addProduct(formData, token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    return this.postMultipart('/food/add', formData, tokenFromStorage);
  },

  async updateProduct(id, formData, token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    return this.patchMultipart(`/food/update/${id}`, formData, tokenFromStorage);
  },

  async deleteProduct(id, token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    return this.delete(`/food/delete/${id}`, tokenFromStorage);
  },

  async getAllProducts(token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    console.log(`Requesting: ${API_CONFIG.BASE_URL}/food/list with token: ${tokenFromStorage}`);
    const result = await this.get('/food/list', tokenFromStorage);
    return result.data;
  },

  async getProductById(id, token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    console.log(`Requesting: ${API_CONFIG.BASE_URL}/food/${id} with token: ${tokenFromStorage}`);
    const result = await this.get(`/food/${id}`, tokenFromStorage);
    return result.data;
  },

  async addToCart(userId, foodId, quantity = 1, size = null, token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    const parsedProductId = parseInt(foodId, 10);
    if (isNaN(parsedProductId)) {
      throw new Error('Invalid foodId: must be a valid number');
    }
    const parsedUserId = parseInt(userId, 10);
    if (isNaN(parsedUserId)) {
      throw new Error('Invalid userId: must be a valid number');
    }
    let endpoint = `/cart?userId=${parsedUserId}&foodId=${parsedProductId}&quantity=${quantity}`;
    if (size) {
      endpoint += `&size=${encodeURIComponent(size)}`;
    }
    console.log(`Requesting: ${API_CONFIG.BASE_URL}${endpoint} with token: ${tokenFromStorage}`);
    const response = await this.post(endpoint, {}, tokenFromStorage);
    console.log('Add to cart response:', response);
    return response;
  },

  async getCartItems(userId, token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    const endpoint = `/cart?userId=${userId}`;
    console.log(`Requesting: ${API_CONFIG.BASE_URL}${endpoint} with token: ${tokenFromStorage}`);
    const result = await this.get(endpoint, tokenFromStorage);
    return result.data || [];
  },

  async increaseCartQuantity(cartItemId, token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    const parsedCartItemId = parseInt(cartItemId, 10);
    if (isNaN(parsedCartItemId)) {
      throw new Error('Invalid cartItemId: must be a valid number');
    }
    const endpoint = `/cart/increase/${parsedCartItemId}`;
    console.log(`Requesting: ${API_CONFIG.BASE_URL}${endpoint} with token: ${tokenFromStorage}`);
    return this.put(endpoint, {}, tokenFromStorage);
  },

  async decreaseCartQuantity(cartItemId, token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    const parsedCartItemId = parseInt(cartItemId, 10);
    if (isNaN(parsedCartItemId)) {
      throw new Error('Invalid cartItemId: must be a valid number');
    }
    const endpoint = `/cart/decrease/${parsedCartItemId}`;
    console.log(`Requesting: ${API_CONFIG.BASE_URL}${endpoint} with token: ${tokenFromStorage}`);
    return this.put(endpoint, {}, tokenFromStorage);
  },

  async deleteCartItem(cartItemId, token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    const parsedCartItemId = parseInt(cartItemId, 10);
    if (isNaN(parsedCartItemId)) {
      throw new Error('Invalid cartItemId: must be a valid number');
    }
    const endpoint = `/cart/${parsedCartItemId}`;
    console.log(`Requesting: ${API_CONFIG.BASE_URL}${endpoint} with token: ${tokenFromStorage}`);
    return this.delete(endpoint, tokenFromStorage);
  },

  async clearCart(userId, token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    const endpoint = `/cart?userId=${userId}`;
    console.log(`Requesting: ${API_CONFIG.BASE_URL}${endpoint} with token: ${tokenFromStorage}`);
    return this.delete(endpoint, tokenFromStorage);
  },

  async placeOrder(orderData, token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    console.log('Placing order request:', orderData);
    const response = await this.post('/orders/place', orderData, tokenFromStorage);
    return response.data;
  },

  async verifyEsewaPayment(transactionUuid, amount, token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    console.log('Verifying eSewa payment:', { transactionUuid, amount });

    if (!transactionUuid || !amount) {
      throw new Error('transactionUuid and amount are required');
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      throw new Error('amount must be a valid positive number');
    }

    const requestBody = {
      transaction_uuid: transactionUuid,
      amount: parsedAmount
    };

    console.log('Sending verification request with body:', requestBody);
    const response = await this.post('/orders/verify-esewa', requestBody, tokenFromStorage);
    console.log('Verification response:', response);
    return response;
  },

  async cancelOrder(userId, orderIdOrItems, token = null) {
    const tokenFromStorage = localStorage.getItem('token');
    console.log('Cancelling order:', { userId, orderIdOrItems });

    if (!userId) {
      throw new Error('userId is required');
    }

    if (Array.isArray(orderIdOrItems)) {
      if (orderIdOrItems.length === 0) {
        throw new Error('At least one item must be selected for cancellation');
      }

      const requestBody = {
        userId: parseInt(userId, 10),
        orderItemIds: orderIdOrItems.map(id => parseInt(id, 10))
      };

      console.log('Sending cancel order items request with body:', requestBody);
      const response = await this.put('/orders/cancel-order-items', requestBody, tokenFromStorage);
      console.log('Cancel order items response:', response);
      return response;
    } else {
      const orderId = orderIdOrItems;
      if (!orderId) {
        throw new Error('orderId is required');
      }

      const requestBody = {
        userId: parseInt(userId, 10),
        orderId: parseInt(orderId, 10)
      };

      console.log('Sending cancel order request with body:', requestBody);
      const response = await this.put('/orders/cancel-order', requestBody, tokenFromStorage);
      console.log('Cancel order response:', response);
      return response;
    }
  },

  async getOrdersByUserId(userId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Fetching orders for user:', userId);

    if (!userId) {
      throw new Error('userId is required');
    }

    const response = await this.get(`/orders/user/${userId}/status`, tokenFromStorage);
    console.log('Orders retrieved:', response);
    return response;
  },

  async getOrdersByChefId(chefId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Fetching orders for chef:', chefId);

    if (!chefId) {
      throw new Error('chefId is required');
    }

    const response = await this.get(`/orders/chef/${chefId}`, tokenFromStorage);
    console.log('Chef orders retrieved:', response);
    return response;
  },

  async updateOrderStatus(orderId, status, userId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Updating order status:', { orderId, status, userId });

    if (!orderId || !status || !userId) {
      throw new Error('orderId, status, and userId are required');
    }

    const requestBody = {
      userId: parseInt(userId, 10),
      status: status
    };

    console.log('Sending order status update request with body:', requestBody);
    const response = await this.put(`/orders/${orderId}/status`, requestBody, tokenFromStorage);
    console.log('Order status updated:', response);
    return response;
  },

  async getReadyOrders(userId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    if (!userId) throw new Error('userId is required');
    const response = await this.get(`/orders/delivery/${userId}/ready`, tokenFromStorage);
    return response;
  },

  async getDeliveryOrders(userId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    if (!userId) throw new Error('userId is required');
    const response = await this.get(`/orders/delivery/${userId}/status?status=PICKED_UP`, tokenFromStorage);
    return response;
  },

  async updateOrderDeliveryStatus(orderId, status, userId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    if (!orderId || !status || !userId) throw new Error('orderId, status, and userId are required');
    const requestBody = { userId: parseInt(userId, 10), status };
    const response = await this.put(`/orders/${orderId}/delivery-status`, requestBody, tokenFromStorage);
    return response;
  },

  async updatePaymentStatus(orderId, userId, paymentStatus, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    if (!orderId || !userId || !paymentStatus) throw new Error('orderId, userId, and paymentStatus are required');
    const requestBody = { userId: parseInt(userId, 10), paymentStatus };
    const response = await this.put(`/orders/${orderId}/payment-status`, requestBody, tokenFromStorage);
    return response;
  },

  async assignOrderToDelivery(orderId, deliveryId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Assigning order to delivery person:', { orderId, deliveryId });

    if (!orderId || !deliveryId) {
      throw new Error('orderId and deliveryId are required');
    }

    const requestBody = {
      deliveryId: parseInt(deliveryId, 10)
    };

    const response = await this.put(`/orders/${orderId}/assign-delivery`, requestBody, tokenFromStorage);
    console.log('Order assignment response:', response);
    return response;
  },

  async updateDeliveryLocation(deliveryId, latitude, longitude, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Updating delivery location:', { deliveryId, latitude, longitude });

    if (!deliveryId || !latitude || !longitude) {
      throw new Error('deliveryId, latitude, and longitude are required');
    }

    const requestBody = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      timestamp: new Date().toISOString()
    };

    const response = await this.put(`/delivery/${deliveryId}/location`, requestBody, tokenFromStorage);
    console.log('Location update response:', response);
    return response;
  },

  async getDeliveryLocation(deliveryId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Fetching delivery location for:', deliveryId);

    if (!deliveryId) {
      throw new Error('deliveryId is required');
    }

    const response = await this.get(`/delivery/${deliveryId}/location`, tokenFromStorage);
    console.log('Delivery location response:', response);
    return response;
  },

  async getAllChefs(token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    const result = await this.get('/users/chefs', tokenFromStorage);
    return result.data;
  },

  async getUserProfile(userId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    if (!userId) throw new Error('userId is required');
    const response = await this.get(`/users/${userId}/profile`, tokenFromStorage);
    return response.data;
  },

  async updateUserProfile(userId, data, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    if (!userId) throw new Error('userId is required');

    const headers = {
      ...(tokenFromStorage && { Authorization: `Bearer ${tokenFromStorage}` }),
    };

    // If data is not FormData, convert it to handle Multipart requests
    let body = data;
    if (!(data instanceof FormData)) {
      body = new FormData();
      Object.keys(data).forEach(key => {
        // Map common frontend fields to backend expected names if different
        const backendKey = key === 'address' ? 'location' :
          key === 'phone' ? 'phoneNumber' :
            key;
        if (data[key] !== undefined && data[key] !== null) {
          body.append(backendKey, data[key]);
        }
      });
    }

    const response = await fetch(`${API_CONFIG.BASE_URL}/users/${userId}/profile`, {
      method: 'PUT',
      headers,
      body,
    });
    return handleResponse(response);
  },

  async getProductFeeds(token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log(`Requesting: ${API_CONFIG.BASE_URL}/food-feed with token: ${tokenFromStorage}`);
    try {
      const result = await this.get('/food-feed', tokenFromStorage);
      return result.data || [];
    } catch (error) {
      console.error('Error fetching product feeds:', error);
      throw new Error('Failed to fetch product feeds');
    }
  },

  async getProductFeedById(id, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log(`Requesting: ${API_CONFIG.BASE_URL}/food-feed/${id} with token: ${tokenFromStorage}`);
    const result = await this.get(`/food-feed/${id}`, tokenFromStorage);
    return result.data;
  },

  async createProductFeed(formData, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log(`Creating product feed with formData:`, formData);
    const headers = {
      ...(tokenFromStorage && { Authorization: `Bearer ${tokenFromStorage}` }),
    };
    const response = await fetch(`${API_CONFIG.BASE_URL}/food-feed`, {
      method: 'POST',
      headers,
      body: formData,
    });
    return handleResponse(response);
  },

  async addComment(feedId, userId, text, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;

    console.log(`Adding comment to feedId: ${feedId} with userId: ${userId} and text: ${text}`);

    // Send both userId and text in request body as form-encoded data
    const formData = new URLSearchParams();
    formData.append('userId', userId);
    formData.append('text', text);

    const response = await fetch(`${API_CONFIG.BASE_URL}/food-feed/${feedId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        ...(tokenFromStorage && { Authorization: `Bearer ${tokenFromStorage}` }),
      },
      body: formData.toString(),
    });

    return handleResponse(response);
  },

  async likeProductFeed(feedId, userId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;

    console.log(`Liking product feed: ${feedId} with userId: ${userId}`);
    // Send userId as query parameter instead of request body
    const result = await this.post(`/food-feed/${feedId}/like?userId=${userId}`, {}, tokenFromStorage);
    return result;
  },

  async toggleLike(feedId, userId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    const data = { userId };
    console.log(`Toggling like for feedId: ${feedId}`, data);
    const result = await this.post(`/food-feed/${feedId}/like`, data, tokenFromStorage);
    return result;
  },

  async getUserProductFeeds(userId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log(`Requesting: ${API_CONFIG.BASE_URL}/food-feed/user/${userId} with token: ${tokenFromStorage}`);
    const result = await this.get(`/food-feed/user/${userId}`, tokenFromStorage);
    return result.data || [];
  },

  async deleteProductFeed(feedId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log(`Deleting product feed: ${feedId}`);
    const result = await this.delete(`/food-feed/${feedId}`, tokenFromStorage);
    return result;
  },

  async updateProductFeedStatus(feedId, status, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    const data = { status };
    console.log(`Updating product feed status: ${feedId} to ${status}`);
    const result = await this.put(`/food-feed/${feedId}/status`, data, tokenFromStorage);
    return result;
  },

  // Comment APIs
  async getCommentsByProduct(productId, userId = null, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    const userIdParam = userId ? `?userId=${userId}` : '';
    console.log(`Fetching comments for product: ${productId}`);
    const result = await this.get(`/comments/product/${productId}${userIdParam}`, tokenFromStorage);
    return result;
  },

  async addComment(data, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Adding comment:', data);
    const result = await this.post('/comments', data, tokenFromStorage);
    return result;
  },

  async updateComment(commentId, data, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log(`Updating comment: ${commentId}`, data);
    const result = await this.put(`/comments/${commentId}`, data, tokenFromStorage);
    return result;
  },

  async deleteComment(commentId, userId, isAdmin = false, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log(`Deleting comment: ${commentId}`);
    const result = await this.delete(`/comments/${commentId}?userId=${userId}&isAdmin=${isAdmin}`, tokenFromStorage);
    return result;
  },

  async toggleCommentLike(commentId, userId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    const data = { userId };
    console.log(`Toggling like for comment: ${commentId}`);
    const result = await this.post(`/comments/${commentId}/like`, data, tokenFromStorage);
    return result;
  },

  async getAllComments(token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Fetching all comments for admin');
    const result = await this.get('/comments/all', tokenFromStorage);
    return result;
  },

  // User Management APIs
  async getAllUsers(token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Fetching all users');
    const result = await this.get('/auth/users', tokenFromStorage);
    return result;
  },

  async deleteUser(userId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Deleting user:', userId);
    // Fixed endpoint path to match backend AuthRestController @DeleteMapping("/delete/users/{id}")
    const result = await this.delete(`/delete/users/${userId}`, tokenFromStorage);
    return result;
  },

  // Contact Message APIs
  async submitContactMessage(contactData, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Submitting contact message:', contactData);
    const result = await this.post('/contact/submit', contactData, tokenFromStorage);
    return result;
  },

  async getAllContactMessages(token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Fetching all contact messages');
    const result = await this.get('/contact/all', tokenFromStorage);
    return result;
  },

  async getUnreadContactMessages(token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Fetching unread contact messages');
    const result = await this.get('/contact/unread', tokenFromStorage);
    return result;
  },

  async markContactMessageAsRead(messageId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Marking contact message as read:', messageId);
    const result = await this.put(`/contact/${messageId}/read`, {}, tokenFromStorage);
    return result;
  },

  async deleteContactMessage(messageId, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    console.log('Deleting contact message:', messageId);
    const result = await this.delete(`/contact/${messageId}`, tokenFromStorage);
    return result;
  },

  async getUnreadContactCount(token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    const result = await this.get('/contact/unread/count', tokenFromStorage);
    return result;
  },

  async getPendingDeliveryUsers(token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    return this.get('/admin/pending-delivery', tokenFromStorage);
  },

  async approveDeliveryUser(id, token = null) {
    const tokenFromStorage = localStorage.getItem('token') || token;
    return this.post(`/admin/approve-delivery/${id}`, {}, tokenFromStorage);
  },
  async getAdminBulkRequests() {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/bulk-orders`, {
      headers: API_CONFIG.HEADERS,
    });
    return handleResponse(response);
  },

  async updateBulkQuote(id, quoteData) {
    const response = await fetch(`${API_CONFIG.BASE_URL}/admin/bulk-orders/${id}/quote`, {
      method: 'PUT',
      headers: API_CONFIG.HEADERS,
      body: JSON.stringify(quoteData),
    });
    return handleResponse(response);
  },

  async submitBulkRequest(requestData) {
    const response = await fetch(`${API_CONFIG.BASE_URL}/bulk-orders/request`, {
      method: 'POST',
      headers: API_CONFIG.HEADERS,
      body: JSON.stringify(requestData),
    });
    return handleResponse(response);
  },

  async getMyBulkRequests(userId) {
    const response = await fetch(`${API_CONFIG.BASE_URL}/bulk-orders/my-requests/${userId}`, {
      headers: API_CONFIG.HEADERS,
    });
    return handleResponse(response);
  },

  async getChatUnreadCount(bulkOrderId, userId) {
    const response = await fetch(`${API_CONFIG.BASE_URL}/chat/unread/${bulkOrderId}?userId=${userId}`, {
      headers: API_CONFIG.HEADERS,
    });
    return handleResponse(response);
  },

  async markChatRead(bulkOrderId, userId) {
    const response = await fetch(`${API_CONFIG.BASE_URL}/chat/mark-read/${bulkOrderId}?userId=${userId}`, {
      method: 'POST',
      headers: API_CONFIG.HEADERS,
    });
    return handleResponse(response);
  },

  // Review APIs
  async addProductReview(reviewData) {
    const tokenFromStorage = localStorage.getItem('token');
    return this.post('/reviews/add', reviewData, tokenFromStorage);
  },

  async getProductReviews(productId) {
    const tokenFromStorage = localStorage.getItem('token');
    return this.get(`/reviews/product/${productId}`, tokenFromStorage);
  },

  async getAllProductReviews() {
    const tokenFromStorage = localStorage.getItem('token');
    return this.get('/reviews/all', tokenFromStorage);
  },

  async checkUserReviewStatus(userId, productId) {
    const tokenFromStorage = localStorage.getItem('token');
    return this.get(`/reviews/status?userId=${userId}&productId=${productId}`, tokenFromStorage);
  },
};