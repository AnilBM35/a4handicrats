import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { User, Plus, Edit, Trash2, Upload, Star, Clock, MapPin, Phone, Mail, Store, TrendingUp, Package, DollarSign, MessageCircle, Image, Video, ThumbsUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../api/apiService';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import imagePathService from '../../services/imageLocation/imagePath';
import { getImageUrl, getVideoUrl } from '../../services/imageLocation/imagePath';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Banner from '../../components/ui/Banner';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const { user, logout, setUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editProfileData, setEditProfileData] = useState({
    email: user?.email || '',
    username: user?.username || '',
    location: user?.address || '',
    phoneNumber: user?.phone || '',
    profilePicture: null,
    profilePicturePreview: user?.profilePicture ? imagePathService.getImageUrl(user.profilePicture) : null,
    coordinate: '',
    description: user?.description || '',
  });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  
  // Get active tab from URL params, default to 'overview'
  const activeTab = searchParams.get('tab') || 'overview';
  
  // Function to change tab and update URL
  const setActiveTab = (tab) => {
    setSearchParams({ tab });
  };
  const [products, setProducts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    originalPrice: '',
    available: true,
    images: [null, null, null], // Support 3 images
    sizes: {
      S: { available: false, stock: 0 },
      M: { available: false, stock: 0 },
      L: { available: false, stock: 0 }
    },
    category: '',
    discountPercentage: ''
  });
  const [imagePreviews, setImagePreviews] = useState([null, null, null]);
  const [orders, setOrders] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');
  const [feeds, setFeeds] = useState([]);
  const [showCreateFeed, setShowCreateFeed] = useState(false);
  const [newFeed, setNewFeed] = useState({
    type: 'text',
    content: '',
    image: null,
    video: null,
    recipe: {
      name: '',
      ingredients: '',
      instructions: '',
      cookingTime: '',
      serves: '',
      image: null,
    },
  });
  const [users, setUsers] = useState([]);
  const [comments, setComments] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);
  
  // Contact Messages State
  const [contactMessages, setContactMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [editUserData, setEditUserData] = useState({
    username: '',
    email: '',
    phone: '',
    address: '',
    role: 'USER'
  });

  // Fetch and sync user profile on mount
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem('user'));
        if (!userData || !userData.id) return;
        const profile = await apiService.getUserProfile(userData.id);
        if (profile) {
          const updatedUser = {
            ...userData, // Use userData from localStorage instead of user from state
            ...profile,
            address: profile.location,
            phone: profile.phoneNumber,
            profilePicture: profile.profilePicture,
            description: profile.description,
          };
          localStorage.setItem('user', JSON.stringify(updatedUser));
          setUser(updatedUser);
          setEditProfileData(prev => ({
            ...prev,
            email: profile.email || '',
            username: profile.username || '',
            location: profile.location || '',
            phoneNumber: profile.phoneNumber || '',
            profilePicture: null,
            profilePicturePreview: profile.profilePicture ? imagePathService.getImageUrl(profile.profilePicture) : null,
            coordinate: profile.coordinate || '',
            description: profile.description || '',
          }));
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        // Optionally show error banner
      }
    };
    fetchUserProfile();
  }, []); // Empty dependency array - only run on mount

  // Get live location (without reverse geocoding to avoid CORS issues)
  const fetchLiveLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setEditProfileData((prev) => ({
            ...prev,
            coordinate: `${lat},${lng}`,
          }));
          toast.info('Location coordinates captured! You can manually enter your address in the Location field.', {
            position: 'top-right',
            autoClose: 3000,
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.error('Could not get your location. Please enter manually.', {
            position: 'top-right',
            autoClose: 3000,
          });
        }
      );
    } else {
      toast.error('Geolocation is not supported by your browser.', {
        position: 'top-right',
        autoClose: 3000,
      });
    }
  };

  // Load products on mount
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem('user'));
        if (!userData || !userData.id) return;
        const id = userData.id;
        const result = await apiService.getProductsById(id);
        setProducts(result.map(item => ({
          id: item.id,
          name: item.name,
          description: item.description,
          price: item.price || item.originalPrice * (1 - (item.discountPercentage || 0) / 100),
          originalPrice: item.originalPrice,
          available: item.available,
          image: imagePathService.getImageUrl(item.imagePath),
          preparationTime: item.preparationTime || '',
          tags: item.tags || [],
          discountPercentage: item.discountPercentage || 0,
          rating: 4.8, // Simulated rating
          orders: Math.floor(Math.random() * 100) + 10 // Simulated orders
        })));
      } catch (error) {
        console.error('Error loading products:', error);
        // Optionally show error banner
      }
    };
    loadProducts();
  }, []);

  // Load orders on mount
  useEffect(() => {
    const loadOrders = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem('user'));
        if (!userData || !userData.id) return;
        const shopkeeperId = userData.id;
        // Use getOrdersByChefId since "chef" and "shopkeeper/admin" are the same role
        const result = await apiService.getOrdersByChefId(shopkeeperId);
        if (result && result.data) {
          // Fetch customer details for each order
          const ordersWithCustomerData = await Promise.all(
            result.data.map(async (order) => {
              if (order.userId && !order.user) {
                try {
                  const customerData = await apiService.getUserProfile(order.userId);
                  return {
                    ...order,
                    user: customerData
                  };
                } catch (error) {
                  console.error(`Error fetching customer data for userId ${order.userId}:`, error);
                  return order; // Return original order if customer data fetch fails
                }
              }
              return order;
            })
          );
          setOrders(ordersWithCustomerData);
        }
      } catch (error) {
        console.error('Error loading orders:', error);
        // Optionally show error banner
      }
    };
    loadOrders();
  }, []);

  // Load feeds on mount
  useEffect(() => {
    const loadFeeds = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem('user'));
        if (!userData || !userData.id) return;
        const shopkeeperId = userData.id;
        const token = userData.token || user?.token;
        const result = await apiService.getProductFeeds(token);
        if (result && Array.isArray(result)) {
          // Filter feeds by current shopkeeper (check shopkeeper.username or shopkeeper.id)
          const shopkeeperFeeds = result.filter(feed => 
            feed.shopkeeper && (
              feed.shopkeeper.username === userData.username || 
              feed.shopkeeper.id === shopkeeperId
            )
          );
          setFeeds(shopkeeperFeeds);
        }
      } catch (error) {
        console.error('Error loading feeds:', error);
      }
    };
    loadFeeds();
  }, [user?.token]);

  // Load users when users tab is active
  useEffect(() => {
    const loadUsers = async () => {
      if (activeTab !== 'users') return;
      try {
        setLoadingUsers(true);
        const result = await apiService.getAllUsers();
        // Filter out admin users (CHEF role)
        const nonAdminUsers = (result.data || []).filter(u => u.role !== 'CHEF');
        setUsers(nonAdminUsers);
      } catch (error) {
        console.error('Error loading users:', error);
      } finally {
        setLoadingUsers(false);
      }
    };
    loadUsers();
  }, [activeTab]);

  // Load comments when comments tab is active
  useEffect(() => {
    const loadComments = async () => {
      if (activeTab !== 'comments') return;
      try {
        setLoadingComments(true);
        const result = await apiService.getAllComments();
        setComments(result.data || []);
      } catch (error) {
        console.error('Error loading comments:', error);
      } finally {
        setLoadingComments(false);
      }
    };
    loadComments();
  }, [activeTab]);

  // Load contact messages when messages tab is active
  useEffect(() => {
    const loadContactMessages = async () => {
      if (activeTab !== 'messages') return;
      try {
        setLoadingMessages(true);
        const result = await apiService.getAllContactMessages();
        setContactMessages(result.data || []);
      } catch (error) {
        console.error('Error loading contact messages:', error);
        toast.error('Failed to load contact messages');
      } finally {
        setLoadingMessages(false);
      }
    };
    loadContactMessages();
  }, [activeTab]);

  const getOrdersByStatus = (status) => {
    if (status === 'ALL') return orders;
    return orders.filter(order => order.status === status);
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      if (!userData || !userData.id) return;
      const shopkeeperId = userData.id;
      const result = await apiService.updateOrderStatus(orderId, newStatus, shopkeeperId);
      if (result && result.data) {
        setOrders(prev => prev.map(order =>
          order.orderId === orderId ? { ...order, status: newStatus } : order
        ));
        toast.success(`Order #${orderId} status updated to ${newStatus}!`, {
          position: 'top-right',
          autoClose: 3000,
        });
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error(error.message || 'Failed to update order status. Please try again.', {
        position: 'top-right',
        autoClose: 3000,
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      originalPrice: '',
      available: true,
      images: [null, null, null],
      sizes: {
        S: { available: false, stock: 0 },
        M: { available: false, stock: 0 },
        L: { available: false, stock: 0 }
      },
      category: '',
      discountPercentage: ''
    });
    setImagePreviews([null, null, null]);
  };

  const handleEditProfileChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === 'file' && files && files[0]) {
      setEditProfileData((prev) => ({
        ...prev,
        profilePicture: files[0],
        profilePicturePreview: URL.createObjectURL(files[0]),
      }));
    } else {
      setEditProfileData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleEditProfileSubmit = async (e) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      const formData = new FormData();
      const userData = JSON.parse(localStorage.getItem('user'));
      const userId = userData?.id || user.id;
      formData.append('id', userId);
      formData.append('email', editProfileData.email);
      formData.append('username', editProfileData.username);
      formData.append('location', editProfileData.location);
      formData.append('phoneNumber', editProfileData.phoneNumber);
      formData.append('coordinate', editProfileData.coordinate || '');
      formData.append('description', editProfileData.description || 'Admin/Shopkeeper at A4 Handicraft');
      if (editProfileData.profilePicture) {
        formData.append('profilePicture', editProfileData.profilePicture);
      }
      console.log('📦 Sending profile update for admin user:', userId);
      if (editProfileData.profilePicture) {
        console.log('📤 Uploading profile picture:', editProfileData.profilePicture.name, editProfileData.profilePicture.size);
      }
      
      const result = await apiService.updateUserProfile(userId, formData);
      console.log('✅ Admin profile update response:', result);
      
      if (result && result.data) {
        // Force fetch the latest profile data
        console.log('🔄 Fetching latest admin profile data...');
        const profile = await apiService.getUserProfile(userId);
        console.log('📥 Latest admin profile:', profile);
        
        if (profile) {
          const updatedUser = {
            ...user,
            ...profile,
            address: profile.location,
            phone: profile.phoneNumber,
            profilePicture: profile.profilePicture,
            description: profile.description,
          };
          console.log('💾 Updating admin user in context and localStorage:', updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
          setUser(updatedUser);
          setEditProfileData(prev => ({
            ...prev,
            email: profile.email || '',
            username: profile.username || '',
            location: profile.location || '',
            phoneNumber: profile.phoneNumber || '',
            profilePicture: null,
            profilePicturePreview: profile.profilePicture ? imagePathService.getImageUrl(profile.profilePicture) : null,
            coordinate: profile.coordinate || '',
            description: profile.description || '',
          }));
        }
        setShowEditProfile(false);
        toast.success('Profile updated successfully!', {
          position: 'top-right',
          autoClose: 2000,
        });
        
        // Reload the page to ensure images are refreshed
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      }
    } catch (error) {
      console.error('❌ Error updating admin profile:', error);
      toast.error(error.message || 'Failed to update profile. Please try again.', {
        position: 'top-right',
        autoClose: 3000,
      });
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageChange = (index, e) => {
    const file = e.target.files?.[0];
    if (file) {
      const newImages = [...formData.images];
      newImages[index] = file;
      setFormData(prev => ({ ...prev, images: newImages }));

      const newPreviews = [...imagePreviews];
      newPreviews[index] = URL.createObjectURL(file);
      setImagePreviews(newPreviews);
    }
  };

  const handleSizeChange = (size, field, value) => {
    setFormData(prev => ({
      ...prev,
      sizes: {
        ...prev.sizes,
        [size]: {
          ...prev.sizes[size],
          [field]: field === 'available' ? value : parseInt(value) || 0
        }
      }
    }));
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.description || !formData.originalPrice) return;
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData || !userData.id) return;
    const formDataToSend = new FormData();
    formDataToSend.append('name', formData.name);
    formDataToSend.append('description', formData.description);
    formDataToSend.append('originalPrice', formData.originalPrice);
    formDataToSend.append('available', formData.available.toString());
    
    // Append sizes as JSON
    formDataToSend.append('sizes', JSON.stringify(formData.sizes));
    
    // Append category
    if (formData.category) {
      formDataToSend.append('category', formData.category);
    }
    
    if (formData.discountPercentage) formDataToSend.append('discountPercentage', formData.discountPercentage);
    
    // Append all 3 images
    formData.images.forEach((image, index) => {
      if (image) {
        formDataToSend.append(`image`, image);
      }
    });
    
    formDataToSend.append('userId', userData.id);
    try {
      const result = await apiService.addProduct(formDataToSend);
      setProducts(prev => [...prev, { ...result.data, rating: 4.8, orders: 0 }]);
      resetForm();
      setShowAddForm(false);
      toast.success('Product added successfully!', {
        position: 'top-right',
        autoClose: 3000,
      });
    } catch (error) {
      console.error('Error adding product:', error);
      toast.error(error.message || 'Failed to add product. Please try again.', {
        position: 'top-right',
        autoClose: 3000,
      });
    }
  };

  const handleEditItem = (item) => {
    setEditingItem(item.id);
    
    // Parse sizes if it's a JSON string
    let parsedSizes = {
      S: { available: false, stock: 0 },
      M: { available: false, stock: 0 },
      L: { available: false, stock: 0 }
    };
    
    if (item.sizes) {
      try {
        parsedSizes = typeof item.sizes === 'string' ? JSON.parse(item.sizes) : item.sizes;
      } catch (error) {
        console.error('Error parsing sizes:', error);
      }
    }
    
    setFormData({
      name: item.name,
      description: item.description,
      originalPrice: item.originalPrice.toString(),
      available: item.available,
      images: [null, null, null],
      sizes: parsedSizes,
      category: item.category || '',
      discountPercentage: item.discountPercentage ? item.discountPercentage.toString() : ''
    });
    
    // Set existing images
    const existingImages = item.imagePaths || [item.image];
    const previews = [null, null, null];
    existingImages.forEach((img, idx) => {
      if (img && idx < 3) {
        previews[idx] = imagePathService.getImageUrl(img);
      }
    });
    setImagePreviews(previews);
  };

  const handleUpdateItem = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.description || !formData.originalPrice) return;
    const formDataToSend = new FormData();
    formDataToSend.append('name', formData.name);
    formDataToSend.append('description', formData.description);
    formDataToSend.append('originalPrice', formData.originalPrice);
    formDataToSend.append('available', formData.available.toString());
    
    // Append sizes as JSON
    formDataToSend.append('sizes', JSON.stringify(formData.sizes));
    
    // Append category
    if (formData.category) {
      formDataToSend.append('category', formData.category);
    }
    
    if (formData.discountPercentage) formDataToSend.append('discountPercentage', formData.discountPercentage);
    
    // Append all 3 images
    formData.images.forEach((image, index) => {
      if (image) {
        formDataToSend.append(`image`, image);
      }
    });
    
    try {
      const result = await apiService.updateProduct(editingItem, formDataToSend);
      setProducts(prev => prev.map(item => item.id === editingItem ? { ...result.data, id: item.id } : item));
      setEditingItem(null);
      resetForm();
      toast.success('Product updated successfully!', {
        position: 'top-right',
        autoClose: 3000,
      });
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error(error.message || 'Failed to update product. Please try again.', {
        position: 'top-right',
        autoClose: 3000,
      });
    }
  };

  const handleDeleteItem = async (id) => {
    const itemToDelete = products.find(item => item.id === id);
    if (window.confirm(`Are you sure you want to delete "${itemToDelete.name}"?`)) {
      try {
        await apiService.deleteProduct(id);
        setProducts(prev => prev.filter(item => item.id !== id));
        toast.success(`"${itemToDelete.name}" deleted successfully!`, {
          position: 'top-right',
          autoClose: 3000,
        });
      } catch (error) {
        console.error('Error deleting product:', error);
        toast.error(error.message || 'Failed to delete product. Please try again.', {
          position: 'top-right',
          autoClose: 3000,
        });
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    resetForm();
  };

  const handleCancelAdd = () => {
    setShowAddForm(false);
    resetForm();
  };

  const handleCreateFeed = async (e) => {
    e.preventDefault();
    if (!newFeed.content.trim()) {
      return;
    }

    // Validate recipe data lengths before sending
    if (newFeed.type === 'recipe') {
      if (newFeed.recipe.instructions.length > 1000) {
        alert('Instructions are too long. Please keep them under 1000 characters.');
        return;
      }
      if (newFeed.recipe.ingredients.length > 500) {
        alert('Ingredients are too long. Please keep them under 500 characters.');
        return;
      }
      if (newFeed.recipe.name.length > 100) {
        alert('Recipe name is too long. Please keep it under 100 characters.');
        return;
      }
    }

    const formData = new FormData();
    formData.append('shopkeeperId', user?.id || 'current-user');
    formData.append('content', newFeed.content);
    const typeMapping = {
      text: 'TEXT',
      image: 'IMAGE',
      video: 'VIDEO',
      recipe: 'RECIPE',
    };
    formData.append('type', typeMapping[newFeed.type.toLowerCase()] || 'TEXT');
    if (newFeed.image) formData.append('image', newFeed.image);
    if (newFeed.video) formData.append('video', newFeed.video);
    if (newFeed.type === 'recipe') {
      formData.append('recipeName', newFeed.recipe.name);
      formData.append('ingredients', newFeed.recipe.ingredients);
      formData.append('instructions', newFeed.recipe.instructions);
      formData.append('cookingTime', newFeed.recipe.cookingTime);
      formData.append('serves', newFeed.recipe.serves);
      formData.append('difficulty', newFeed.recipe.difficulty || 'Medium');
      if (newFeed.recipe.image) formData.append('image', newFeed.recipe.image);
    }

    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      const token = userData.token || user?.token;
      const response = await apiService.createProductFeed(formData, token);
      setFeeds((prev) => [response.data, ...prev]);
      setNewFeed({
        type: 'text',
        content: '',
        image: null,
        video: null,
        recipe: { name: '', ingredients: '', instructions: '', cookingTime: '', serves: '', image: null },
      });
      setShowCreateFeed(false);
      toast.success('Post created successfully!', {
        position: 'top-right',
        autoClose: 3000,
      });
    } catch (error) {
      console.error('Error creating feed:', error);
      toast.error(error.message || 'Failed to create post. Please try again.', {
        position: 'top-right',
        autoClose: 3000,
      });
    }
  };

  const handleDeleteFeed = async (feedId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        const userData = JSON.parse(localStorage.getItem('user'));
        const token = userData.token || user?.token;
        await apiService.deleteProductFeed(feedId, token);
        setFeeds((prev) => prev.filter(feed => feed.id !== feedId));
        toast.success('Post deleted successfully!', {
          position: 'top-right',
          autoClose: 3000,
        });
      } catch (error) {
        console.error('Error deleting feed:', error);
        toast.error(error.message || 'Failed to delete post. Please try again.', {
          position: 'top-right',
          autoClose: 3000,
        });
      }
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await apiService.deleteComment(commentId, user.id, true);
        setComments((prev) => prev.filter(comment => comment.id !== commentId));
        toast.success('Comment deleted successfully!', {
          position: 'top-right',
          autoClose: 3000,
        });
      } catch (error) {
        console.error('Error deleting comment:', error);
        toast.error(error.message || 'Failed to delete comment. Please try again.', {
          position: 'top-right',
          autoClose: 3000,
        });
      }
    }
  };

  const handleMarkMessageAsRead = async (messageId) => {
    try {
      await apiService.markContactMessageAsRead(messageId);
      setContactMessages((prev) =>
        prev.map(msg => msg.id === messageId ? { ...msg, isRead: true } : msg)
      );
      toast.success('Message marked as read');
    } catch (error) {
      console.error('Error marking message as read:', error);
      toast.error('Failed to mark message as read');
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      try {
        await apiService.deleteContactMessage(messageId);
        setContactMessages((prev) => prev.filter(msg => msg.id !== messageId));
        toast.success('Message deleted successfully!');
      } catch (error) {
        console.error('Error deleting message:', error);
        toast.error('Failed to delete message. Please try again.');
      }
    }
  };

  const handleEditUser = (userToEdit) => {
    setEditingUser(userToEdit);
    setEditUserData({
      username: userToEdit.username || '',
      email: userToEdit.email || '',
      phone: userToEdit.phoneNumber || userToEdit.phone || '',
      address: userToEdit.location || userToEdit.address || '',
      role: userToEdit.role || 'USER'
    });
    setShowEditUserModal(true);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      await apiService.updateUserProfile(editingUser.id, editUserData);
      // Refresh user list
      const result = await apiService.getAllUsers();
      const nonAdminUsers = (result.data || []).filter(u => u.role !== 'CHEF');
      setUsers(nonAdminUsers);
      setShowEditUserModal(false);
      toast.success('User updated successfully!', {
        position: 'top-right',
        autoClose: 3000,
      });
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error(error.message || 'Failed to update user. Please try again.', {
        position: 'top-right',
        autoClose: 3000,
      });
    }
  };

  const handleDeleteUser = async (userId, username) => {
    if (window.confirm(`Are you sure you want to delete user "${username}"?`)) {
      try {
        await apiService.deleteUser(userId);
        setUsers((prev) => prev.filter(u => u.id !== userId));
        toast.success('User deleted successfully!', {
          position: 'top-right',
          autoClose: 3000,
        });
      } catch (error) {
        console.error('Error deleting user:', error);
        toast.error(error.message || 'Failed to delete user. Please try again.', {
          position: 'top-right',
          autoClose: 3000,
        });
      }
    }
  };

  const toggleFeedAvailability = async (feedId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      const userData = JSON.parse(localStorage.getItem('user'));
      const token = userData.token || user?.token;
      await apiService.updateProductFeedStatus(feedId, newStatus, token);
      setFeeds((prev) => prev.map(feed => 
        feed.id === feedId ? { ...feed, status: newStatus } : feed
      ));
    } catch (error) {
      console.error('Error updating feed status:', error);
    }
  };

  const toggleAvailability = async (id) => {
    const item = products.find(item => item.id === id);
    const newAvailability = !item.available;
    const formDataToSend = new FormData();
    formDataToSend.append('available', newAvailability.toString());
    try {
      const result = await apiService.updateProduct(id, formDataToSend);
      setProducts(prev => prev.map(item => item.id === id ? { ...result.data, id: item.id } : item));
    } catch (error) {
      console.error('Error toggling availability:', error);
      // Optionally show error banner
    }
  };

  // Calculate dashboard stats
  const dashboardStats = {
    totalProducts: products.length,
    totalOrders: orders.length,
    revenue: orders
      .filter(order => order.status !== 'CANCELLED') // Exclude cancelled orders from revenue
      .reduce((sum, order) => sum + (order.amount || 0), 0),
    avgRating: products.length > 0 ? (products.reduce((sum, item) => sum + item.rating, 0) / products.length).toFixed(1) : '0.0'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-50">
      {/* Enhanced Header */}
      <header className="bg-white backdrop-blur-lg border-b border-gray-200/50 sticky top-0 z-40 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img 
                src="/logo.png" 
                alt="A4 Handicraft Logo" 
                className="w-24 h-24 object-contain"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Admin Dashboard
                </h1>
                <p className="text-sm text-gray-600">Welcome back, {user?.username}</p>
              </div>
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="flex items-center space-x-3 p-2 rounded-2xl hover:bg-gray-50 transition-all duration-200"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
                  {editProfileData.profilePicturePreview ? (
                    <img 
                      src={editProfileData.profilePicturePreview} 
                      alt="Profile" 
                      className="w-12 h-12 rounded-2xl object-cover"
                    />
                  ) : (
                    <span className="text-white font-bold text-lg">
                      {user?.username ? user.username.charAt(0).toUpperCase() : 'C'}
                    </span>
                  )}
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-sm font-semibold text-gray-900">{user?.username || 'Shopkeeper'}</div>
                  <div className="text-xs text-gray-600 font-medium uppercase tracking-wide">
                    {user?.role === 'CHEF' ? 'ADMIN' : (user?.role || 'ADMIN')}
                  </div>
                </div>
              </button>

              {showProfileDropdown && (
                <div className="absolute right-0 top-16 w-80 bg-white rounded-3xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                  <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 border-b border-gray-100">
                    <div className="flex items-center space-x-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-indigo-400 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
                        {editProfileData.profilePicturePreview ? (
                          <img 
                            src={editProfileData.profilePicturePreview} 
                            alt="Profile" 
                            className="w-16 h-16 rounded-2xl object-cover"
                          />
                        ) : (
                          <span className="text-white font-bold text-xl">
                            {user?.username ? user.username.charAt(0).toUpperCase() : 'C'}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900">{user?.username || 'Shopkeeper'}</h3>
                        <p className="text-sm text-indigo-600 font-medium uppercase tracking-wide">{user?.role || 'Shopkeeper'}</p>
                        <p className="text-xs text-gray-600 mt-1">{user?.email}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <div className="space-y-2">
                      {user?.phone && (
                        <div className="flex items-center space-x-3 text-sm text-gray-600">
                          <Phone className="w-4 h-4" />
                          <span>{user.phone}</span>
                        </div>
                      )}
                      {user?.address && (
                        <div className="flex items-center space-x-3 text-sm text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span className="truncate">{user.address}</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3 pt-4 border-t border-gray-100">
                      <Button
                        onClick={() => setShowEditProfile(true)}
                        variant="secondary"
                        className="w-full justify-start"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Profile
                      </Button>
                      <Button
                        onClick={logout}
                        variant="danger"
                        className="w-full justify-start"
                      >
                        Logout
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Enhanced Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Enhanced Tab Navigation */}
        <div className="flex flex-wrap gap-2 mb-8 p-2 bg-white/80 backdrop-blur-sm rounded-2xl border border-blue-200/50 shadow-lg">
          {[
            { id: 'overview', label: 'Overview', icon: TrendingUp },
            { id: 'products', label: 'Products', icon: Store },
            { id: 'orders', label: 'Orders', icon: Package },
            { id: 'feeds', label: 'Offers', icon: MessageCircle },
            { id: 'users', label: 'User Management', icon: User },
            { id: 'comments', label: 'Comments', icon: MessageCircle },
            { id: 'messages', label: 'Message Box', icon: Mail }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                activeTab === id
                  ? 'bg-gradient-to-r from-indigo-500 to-blue-600 text-white shadow-lg transform scale-105'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/80'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200 shadow-lg hover:shadow-xl transition-shadow duration-300" hover>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-600 text-sm font-semibold uppercase tracking-wide">Total Products</p>
                    <p className="text-3xl font-bold text-blue-900 mt-2">{dashboardStats.totalProducts}</p>
                  </div>
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <Store className="w-7 h-7 text-white" />
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-indigo-50 to-blue-100 border-indigo-200 shadow-lg hover:shadow-xl transition-shadow duration-300" hover>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-indigo-600 text-sm font-semibold uppercase tracking-wide">Total Orders</p>
                    <p className="text-3xl font-bold text-indigo-900 mt-2">{dashboardStats.totalOrders}</p>
                  </div>
                  <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <Package className="w-7 h-7 text-white" />
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-indigo-50 to-indigo-100 border-blue-200 shadow-lg hover:shadow-xl transition-shadow duration-300" hover>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-600 text-sm font-semibold uppercase tracking-wide">Revenue</p>
                    <p className="text-3xl font-bold text-blue-900 mt-2">NRs.{dashboardStats.revenue.toFixed(0)}</p>
                  </div>
                  <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <DollarSign className="w-7 h-7 text-white" />
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-lg hover:shadow-xl transition-shadow duration-300" hover>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-600 text-sm font-semibold uppercase tracking-wide">Avg Rating</p>
                    <p className="text-3xl font-bold text-blue-900 mt-2">{dashboardStats.avgRating}</p>
                  </div>
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <Star className="w-7 h-7 text-white" />
                  </div>
                </div>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Popular Products</h3>
                <div className="space-y-4">
                  {products.slice(0, 3).map((item, index) => (
                    <div key={item.id} className="flex items-center space-x-4 p-3 rounded-xl bg-gray-50">
                      <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{item.name}</h4>
                        <div className="flex items-center space-x-2 mt-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-sm text-gray-600">{item.rating}</span>
                          <span className="text-sm text-gray-400">•</span>
                          <span className="text-sm text-gray-600">{item.orders} orders</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-gray-900">NRs.{item.price}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Orders</h3>
                <div className="space-y-4">
                  {orders.slice(0, 3).map((order) => (
                    <div key={order.orderId} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                      <div>
                        <h4 className="font-semibold text-gray-900">Order #{order.orderId}</h4>
                        <p className="text-sm text-gray-600">{order.user?.username}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant={
                          order.status === 'PLACED' ? 'warning' :
                          order.status === 'CONFIRMED' ? 'info' :
                          order.status === 'PREPARING' ? 'warning' :
                          order.status === 'READY' ? 'success' :
                          order.status === 'DELIVERED' ? 'success' :
                          'danger'
                        }>
                          {order.status}
                        </Badge>
                        <div className="text-sm font-semibold text-gray-900 mt-1">NRs.{order.amount}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
            <div className="space-y-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Product Management</h2>
                    <p className="text-gray-600 mt-1">Manage your products and their availability</p>
                </div>
                <Button onClick={() => setShowAddForm(true)} className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg transform hover:scale-105 transition-all duration-300">
                    <Plus className="w-5 h-5 mr-2" />
                    Add New Product
                </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {products.map((item) => (
                    <Card key={item.id} className="overflow-hidden group" hover>
                    <div className="relative">
                        <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        
                        <div className="absolute top-4 left-4">
                        <Badge 
                            variant={item.available ? 'success' : 'danger'}
                            className={`shadow-lg backdrop-blur-sm ${!item.available ? 'bg-red-400 text-white' : ''}`}
                        >
                            {item.available ? 'Available' : 'Unavailable'}
                        </Badge>
                        </div>

                        {item.discountPercentage > 0 && (
                        <div className="absolute top-4 right-4">
                            <Badge variant="warning" className="shadow-lg backdrop-blur-sm">
                            {item.discountPercentage}% OFF
                            </Badge>
                        </div>
                        )}

                        <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="flex space-x-2">
                            <button 
                            onClick={() => handleEditItem(item)} 
                            className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-lg"
                            >
                            <Edit className="w-4 h-4 text-gray-700" />
                            </button>
                            <button 
                            onClick={() => handleDeleteItem(item.id)} 
                            className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-lg"
                            >
                            <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                        </div>
                        </div>
                    </div>

                    <div className="p-6">
                        <div className="flex items-start justify-between mb-3">
                        <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{item.name}</h3>
                        <div className="flex items-center space-x-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="text-sm font-semibold text-gray-700">{item.rating}</span>
                        </div>
                        </div>
                        
                        <p className="text-gray-600 mb-4 text-sm line-clamp-2">{item.description}</p>
                        
                        <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                            <span className="text-2xl font-bold text-gray-900">NRs.{item.price}</span>
                            {item.originalPrice && item.originalPrice !== item.price && (
                                                          <span className="text-sm text-gray-500 line-through">NRs.{item.originalPrice}</span>
                            )}
                        </div>
                        {item.preparationTime && (
                            <div className="flex items-center space-x-1 text-gray-500">
                            <Clock className="w-4 h-4" />
                            <span className="text-sm">{item.preparationTime}</span>
                            </div>
                        )}
                        </div>

                        {item.tags && item.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                            {item.tags.slice(0, 3).map((tag, index) => (
                            <Badge key={index} className="text-xs">
                                {tag}
                            </Badge>
                            ))}
                        </div>
                        )}

                        <div className="flex items-center justify-between">
                        <Button 
                            size="sm" 
                            onClick={() => toggleAvailability(item.id)}
                            className={`${item.available ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'} text-white border-0 font-medium`}
                        >
                            {item.available ? 'Disable' : 'Enable'}
                        </Button>
                        <span className="text-sm text-gray-500">{item.orders} orders</span>
                        </div>
                    </div>
                    </Card>
                ))}
                </div>

                {products.length === 0 && (
                <Card className="p-12 text-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Store className="w-10 h-10 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No products yet</h3>
                    <p className="text-gray-600 mb-6">Start building your collection by adding your first product!</p>
                    <Button onClick={() => setShowAddForm(true)}>
                    <Plus className="w-5 h-5 mr-2" />
                    Add Your First Product
                    </Button>
                </Card>
                )}
            </div>
            )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Order Management</h2>
              <p className="text-gray-600 mt-1">Track and manage your incoming orders</p>
            </div>

            <Card className="p-6">
              <div className="flex flex-wrap gap-3">
                {['ALL', 'PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'CANCELLED'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setOrderStatusFilter(status)}
                    className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                      orderStatusFilter === status
                        ? 'bg-gradient-to-r from-indigo-500 to-blue-600 text-white shadow-lg transform scale-105'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {status} {status !== 'ALL' && `(${getOrdersByStatus(status).length})`}
                  </button>
                ))}
              </div>
            </Card>

            <div className="space-y-6">
              {getOrdersByStatus(orderStatusFilter).length > 0 ? (
                getOrdersByStatus(orderStatusFilter).map((order) => (
                  <Card key={order.orderId} className="overflow-hidden" hover>
                    <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-b border-gray-100">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-blue-500 rounded-2xl flex items-center justify-center">
                            <Package className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">Order #{order.orderId}</h3>
                            <p className="text-sm text-gray-600">
                              {order.orderDate ? new Date(order.orderDate).toLocaleString() : 'Date not available'}
                            </p>
                          </div>
                        </div>
                        <Badge 
                          variant={
                            order.status === 'PLACED' ? 'warning' :
                            order.status === 'CONFIRMED' ? 'info' :
                            order.status === 'PREPARING' ? 'warning' :
                            order.status === 'READY' ? 'success' :
                            'danger'
                          }
                          className="text-sm font-semibold px-4 py-2"
                        >
                          {order.status}
                        </Badge>
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <User className="w-4 h-4 mr-2" />
                            Customer Details
                          </h4>
                          <div className="space-y-2 text-sm">
                            <div className="font-medium">{order.user?.username || 'N/A'}</div>
                            <div className="flex items-center space-x-2 text-gray-600">
                              <Mail className="w-4 h-4" />
                              <span>{order.user?.email || 'N/A'}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-gray-600">
                              <Phone className="w-4 h-4" />
                              <span>{order.user?.phoneNumber || 'N/A'}</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <MapPin className="w-4 h-4 mr-2" />
                            Delivery Information
                          </h4>
                          <div className="space-y-2 text-sm">
                            <div className="text-gray-900">{order.deliveryLocation || 'N/A'}</div>
                            <div className="flex items-center space-x-2 text-gray-600">
                              <Phone className="w-4 h-4" />
                              <span>{order.deliveryPhone || 'N/A'}</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <DollarSign className="w-4 h-4 mr-2" />
                            Payment Details
                          </h4>
                          <div className="space-y-2 text-sm">
                            <div className="text-2xl font-bold text-indigo-600">
                              NRs.{order.amount ? order.amount.toFixed(2) : '0.00'}
                            </div>
                            <div className="text-gray-600">{order.paymentMethod || 'N/A'}</div>
                            <Badge variant="success" className="text-xs">
                              {order.paymentStatus || 'Paid'}
                            </Badge>
                          </div>
                        </div>
                                             </div>

                       {/* Order Items Section */}
                       {order.orderItems && order.orderItems.length > 0 && (
                         <div className="mt-6">
                           <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                             <Store className="w-4 h-4 mr-2" />
                             Order Items ({order.orderItems.length})
                           </h4>
                           <div className="space-y-3">
                             {order.orderItems.map((item) => {
                               const product = item.product || item.foodItem || {};
                               const imagePath = product.imagePaths?.[0] || product.imagePath || '';
                               return (
                               <div key={item.orderItemId} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-xl">
                                 <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                                   <img 
                                     src={imagePath ? imagePathService.getImageUrl(imagePath) : 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=150'} 
                                     alt={product.name || 'Product'}
                                     className="w-full h-full object-cover"
                                     onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=150'; }}
                                   />
                                 </div>
                                 <div className="flex-1">
                                   <h5 className="font-semibold text-gray-900">{product.name || 'Product'}</h5>
                                   <p className="text-sm text-gray-600 line-clamp-1">{product.description || 'No description'}</p>
                                   <div className="flex items-center space-x-2 mt-1">
                                     <span className="text-sm text-gray-500">NRs.{product.price || 0}</span>
                                     {product.preparationTime && (
                                       <>
                                         <span className="text-gray-400">•</span>
                                         <span className="text-sm text-gray-500">{product.preparationTime}</span>
                                       </>
                                     )}
                                   </div>
                                 </div>
                                 <div className="text-right">
                                   <div className="text-lg font-bold text-gray-900">x{item.quantity || 1}</div>
                                   <div className="text-sm text-gray-600">
                                     NRs.{((product.price || 0) * (item.quantity || 1)).toFixed(2)}
                                   </div>
                                 </div>
                               </div>
                             );
                             })}
                           </div>
                         </div>
                       )}

                       <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
                        {order.status === 'PLACED' && (
                          <Button 
                            size="sm" 
                            onClick={() => updateOrderStatus(order.orderId, 'CONFIRMED')}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            Confirm Order
                          </Button>
                        )}
                        {order.status === 'CONFIRMED' && (
                          <Button 
                            size="sm" 
                            onClick={() => updateOrderStatus(order.orderId, 'PREPARING')}
                            className="bg-purple-600 hover:bg-purple-700"
                          >
                            Start Preparing
                          </Button>
                        )}
                        {order.status === 'PREPARING' && (
                          <Button 
                            size="sm" 
                            onClick={() => updateOrderStatus(order.orderId, 'READY')}
                            variant="success"
                          >
                            Mark as Ready
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <Card className="p-12 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Package className="w-10 h-10 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No {orderStatusFilter.toLowerCase()} orders
                  </h3>
                  <p className="text-gray-600">
                    {orderStatusFilter === 'ALL' 
                      ? 'Orders will appear here when customers place them!'
                      : `No ${orderStatusFilter.toLowerCase()} orders at the moment.`
                    }
                  </p>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Feeds Tab */}
        {activeTab === 'feeds' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Your Product Feeds</h2>
                <p className="text-gray-600 mt-1">Share your culinary creations and recipes with your followers!</p>
              </div>
              <Button onClick={() => setShowCreateFeed(true)} className="shadow-lg">
                <Plus className="w-5 h-5 mr-2" />
                Create New Feed
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {feeds.map((feed) => (
                <Card key={feed.id} className="overflow-hidden group" hover>
                  <div className="relative">
                    {feed.type === 'IMAGE' && feed.imagePath && (
                      <img 
                        src={getImageUrl(feed.imagePath)} 
                        alt={feed.content} 
                        className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500" 
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
                        }}
                      />
                    )}
                    {feed.type === 'VIDEO' && feed.videoPath && (
                      <video 
                        src={getVideoUrl(feed.videoPath)} 
                        className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500" 
                        onError={(e) => {
                          console.error('Video loading error:', e);
                          e.target.style.display = 'none';
                          const errorDiv = document.createElement('div');
                          errorDiv.className = 'w-full h-56 bg-gray-200 flex items-center justify-center';
                          errorDiv.innerHTML = '<p class="text-gray-500">Video not available</p>';
                          e.target.parentNode.appendChild(errorDiv);
                        }}
                      />
                    )}
                    {feed.type === 'TEXT' && (
                      <div className="w-full h-56 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                        <MessageCircle className="w-12 h-12 text-gray-400" />
                      </div>
                    )}
                    {feed.type === 'RECIPE' && (
                      feed.recipe && feed.recipe.imagePath ? (
                        <img 
                          src={getImageUrl(feed.recipe.imagePath)} 
                          alt={feed.recipe.name || feed.content} 
                          className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500" 
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/400x300?text=Recipe+Image';
                          }}
                        />
                      ) : (
                        <div className="w-full h-56 bg-gradient-to-br from-orange-100 to-yellow-200 flex items-center justify-center">
                          <Store className="w-12 h-12 text-orange-500" />
                        </div>
                      )
                    )}
                    
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    
                    <div className="absolute top-4 left-4">
                      <Badge 
                        variant={feed.status === 'ACTIVE' ? 'success' : 'danger'}
                        className={`shadow-lg backdrop-blur-sm ${feed.status === 'INACTIVE' ? 'bg-red-400 text-white' : ''}`}
                      >
                        {feed.status || 'ACTIVE'}
                      </Badge>
                    </div>

                    <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleDeleteFeed(feed.id)} 
                          className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-lg"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                        <button 
                          onClick={() => toggleFeedAvailability(feed.id, feed.status)} 
                          className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-lg"
                        >
                          <MessageCircle className="w-4 h-4 text-gray-700" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 line-clamp-1 mb-2">{feed.content}</h3>
                    
                    {feed.type === 'RECIPE' && feed.recipe && (
                      <div className="mb-4 p-3 bg-orange-50 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">{feed.recipe.name}</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                          <div><strong>Time:</strong> {feed.recipe.cookingTime}</div>
                          <div><strong>Serves:</strong> {feed.recipe.serves}</div>
                          <div><strong>Difficulty:</strong> {feed.recipe.difficulty}</div>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center space-x-2 text-gray-500 text-sm">
                      <Clock className="w-4 h-4" />
                      {feed.createdAt ? new Date(feed.createdAt).toLocaleDateString() : 'Date not available'}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {feeds.length === 0 && (
              <Card className="p-12 text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <MessageCircle className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No feeds yet</h3>
                <p className="text-gray-600 mb-6">Start sharing your culinary journey with your followers!</p>
                <Button onClick={() => setShowCreateFeed(true)}>
                  <Plus className="w-5 h-5 mr-2" />
                  Create Your First Feed
                </Button>
              </Card>
            )}
          </div>
        )}

        {/* Enhanced Edit Profile Modal */}
        {showEditProfile && (
          <Modal isOpen={showEditProfile} onClose={() => setShowEditProfile(false)} title="Edit Profile" size="lg">
            <form onSubmit={handleEditProfileSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input 
                  label="Email" 
                  name="email" 
                  type="email"
                  value={editProfileData.email} 
                  onChange={handleEditProfileChange} 
                  required 
                  icon={<Mail className="w-4 h-4 text-gray-400" />}
                />
                <Input 
                  label="Username" 
                  name="username" 
                  value={editProfileData.username} 
                  onChange={handleEditProfileChange} 
                  required 
                  icon={<User className="w-4 h-4 text-gray-400" />}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                <div className="flex space-x-2">
                  <Input 
                    name="location" 
                    value={editProfileData.location} 
                    onChange={handleEditProfileChange} 
                    placeholder="Enter your location manually"
                    icon={<MapPin className="w-4 h-4 text-gray-400" />}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={fetchLiveLocation}
                    className="whitespace-nowrap"
                    title="Get my current coordinates"
                  >
                    <MapPin className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <Input 
                label="Phone Number" 
                name="phoneNumber" 
                type="tel"
                value={editProfileData.phoneNumber} 
                onChange={handleEditProfileChange} 
                icon={<Phone className="w-4 h-4 text-gray-400" />}
              />

              <Input 
                label="Coordinate (Optional)" 
                name="coordinate" 
                value={editProfileData.coordinate} 
                onChange={handleEditProfileChange} 
                placeholder="e.g., 27.7172,85.3240"
                icon={<MapPin className="w-4 h-4 text-gray-400" />}
              />

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Profile Picture</label>
                <div className="flex items-center space-x-4">
                  <input 
                    type="file" 
                    name="profilePicture" 
                    accept="image/*" 
                    onChange={handleEditProfileChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                  />
                  {editProfileData.profilePicturePreview && (
                    <img 
                      src={editProfileData.profilePicturePreview} 
                      alt="Preview" 
                      className="w-16 h-16 object-cover rounded-xl border-2 border-gray-200" 
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                <textarea
                  name="description"
                  value={editProfileData.description}
                  onChange={handleEditProfileChange}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 resize-none"
                  placeholder="Tell customers about yourself and your cooking style..."
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <Button 
                  type="submit" 
                  disabled={isUpdatingProfile}
                  className="flex-1"
                >
                  {isUpdatingProfile ? 'Saving Changes...' : 'Save Changes'}
                </Button>
                <Button 
                  type="button" 
                  variant="secondary"
                  onClick={() => setShowEditProfile(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Modal>
        )}

        {/* Enhanced Add/Edit Product Modal */}
        {(showAddForm || editingItem) && (
          <Modal 
            isOpen={showAddForm || !!editingItem} 
            onClose={editingItem ? handleCancelEdit : handleCancelAdd} 
            title={editingItem ? 'Edit Product' : 'Add New Product'}
            size="lg"
          >
            <form onSubmit={editingItem ? handleUpdateItem : handleAddItem} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input 
                  label="Product Name" 
                  name="name" 
                  value={formData.name} 
                  onChange={handleInputChange} 
                  required 
                  placeholder="Enter product name"
                />
                <Input 
                  label="Price (NRs.)" 
                  name="originalPrice" 
                  type="number" 
                  value={formData.originalPrice} 
                  onChange={handleInputChange} 
                  required 
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 resize-none"
                  placeholder="Describe your product..."
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input 
                  label="Discount (%)" 
                  name="discountPercentage" 
                  type="number" 
                  value={formData.discountPercentage} 
                  onChange={handleInputChange} 
                  placeholder="0"
                  min="0"
                  max="100"
                />
              </div>

              {/* Size Selection with Stock */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Available Sizes</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {['S', 'M', 'L'].map(size => (
                    <div key={size} className="border border-gray-200 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.sizes[size].available}
                            onChange={(e) => handleSizeChange(size, 'available', e.target.checked)}
                            className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-lg font-bold text-gray-900">{size}</span>
                        </label>
                      </div>
                      {formData.sizes[size].available && (
                        <Input
                          label="Stock"
                          type="number"
                          value={formData.sizes[size].stock}
                          onChange={(e) => handleSizeChange(size, 'stock', e.target.value)}
                          placeholder="0"
                          min="0"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Category Dropdown */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  name="category"
                  value={formData.category || ''}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="">Select Category</option>
                  <option value="silk">Silk</option>
                  <option value="hemp">Hemp</option>
                  <option value="cotton">Cotton</option>
                  <option value="mixed">Mixed Materials</option>
                </select>
              </div>

              {/* Multiple Image Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Product Images (Up to 3)</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[0, 1, 2].map(index => (
                    <div key={index} className="space-y-2">
                      <label className="block text-xs font-medium text-gray-600">Image {index + 1}</label>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => handleImageChange(index, e)}
                        className="block w-full text-sm text-gray-500 file:mr-2 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                      {imagePreviews[index] && (
                        <div className="relative">
                          <img 
                            src={imagePreviews[index]} 
                            alt={`Preview ${index + 1}`} 
                            className="w-full h-32 object-cover rounded-lg border-2 border-gray-200" 
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">Upload images showing different colors or angles of the product</p>
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="available"
                  name="available"
                  checked={formData.available}
                  onChange={handleInputChange}
                  className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <label htmlFor="available" className="text-sm font-medium text-gray-900">
                  Available for orders
                </label>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <Button type="submit" className="flex-1">
                  {editingItem ? 'Update Product' : 'Add Product'}
                </Button>
                <Button 
                  type="button" 
                  variant="secondary"
                  onClick={editingItem ? handleCancelEdit : handleCancelAdd}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Modal>
        )}

        {/* Enhanced Create Feed Modal */}
        {showCreateFeed && (
          <Modal 
            isOpen={showCreateFeed} 
            onClose={() => setShowCreateFeed(false)} 
            title="Create New Product Feed"
            size="lg"
          >
            <form onSubmit={handleCreateFeed} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Feed Type</label>
                <select
                  value={newFeed.type}
                  onChange={(e) => setNewFeed(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="text">Text Post</option>
                  <option value="image">Image Post</option>
                  <option value="video">Video Post</option>
                  <option value="recipe">Recipe Post</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Content <span className="text-red-500">*</span></label>
                <textarea
                  value={newFeed.content}
                  onChange={(e) => setNewFeed(prev => ({ ...prev, content: e.target.value }))}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 resize-none"
                  placeholder="Share details about your offer or promotion..."
                  required
                />
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs text-gray-500">
                    {newFeed.content.length}/500 characters
                  </span>
                  {newFeed.content.length > 450 && (
                    <span className="text-xs text-orange-500">
                      {500 - newFeed.content.length} characters remaining
                    </span>
                  )}
                </div>
              </div>

              {(newFeed.type === 'image' || newFeed.type === 'video') && (
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">
                    {newFeed.type === 'image' ? 'Upload Image' : 'Upload Video'} <span className="text-red-500">*</span>
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-indigo-400 transition-colors duration-200">
                    <input 
                      type="file" 
                      accept={newFeed.type === 'image' ? 'image/*' : 'video/*'}
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          // Check file size (5MB for images, 50MB for videos)
                          const maxSize = newFeed.type === 'image' ? 5 * 1024 * 1024 : 50 * 1024 * 1024;
                          if (file.size > maxSize) {
                            console.error(`File too large. Maximum size: ${newFeed.type === 'image' ? '5MB' : '50MB'}`);
                            return;
                          }
                          setNewFeed(prev => ({ ...prev, [newFeed.type]: file }));
                        }
                      }}
                      className="hidden"
                      id={`file-upload-${newFeed.type}`}
                    />
                    <label htmlFor={`file-upload-${newFeed.type}`} className="cursor-pointer">
                      {newFeed.type === 'image' ? (
                        <Image className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      ) : (
                        <Video className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      )}
                      <div className="text-gray-600">
                        <span className="font-medium text-indigo-600 hover:text-indigo-500">
                          Click to upload
                        </span>{' '}
                        or drag and drop
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {newFeed.type === 'image' 
                          ? 'PNG, JPG, GIF up to 5MB' 
                          : 'MP4, AVI, MOV up to 50MB'
                        }
                      </div>
                    </label>
                  </div>
                  {newFeed[newFeed.type] && (
                    <div className="relative">
                      {newFeed.type === 'image' ? (
                        <img 
                          src={URL.createObjectURL(newFeed[newFeed.type])} 
                          alt="Preview" 
                          className="w-full h-48 object-cover rounded-xl border-2 border-gray-200" 
                        />
                      ) : (
                        <video 
                          src={URL.createObjectURL(newFeed[newFeed.type])} 
                          controls 
                          className="w-full h-48 object-cover rounded-xl border-2 border-gray-200" 
                        />
                      )}
                      <button
                        onClick={() => setNewFeed(prev => ({ ...prev, [newFeed.type]: null }))}
                        className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                      >
                        ×
                      </button>
                    </div>
                  )}
                </div>
              )}

              {newFeed.type === 'recipe' && (
                <div className="space-y-4 p-4 bg-gray-50 rounded-xl">
                  <h4 className="font-semibold text-gray-900 flex items-center">
                    <Store className="w-5 h-5 mr-2 text-indigo-600" />
                    Recipe Details
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input 
                      label="Recipe Name" 
                      name="recipeName" 
                      value={newFeed.recipe.name} 
                      onChange={(e) => setNewFeed(prev => ({ ...prev, recipe: { ...prev.recipe, name: e.target.value } }))} 
                      maxLength={100}
                      required 
                      placeholder="Enter recipe name"
                    />
                    <Input 
                      label="Cooking Time" 
                      name="cookingTime" 
                      value={newFeed.recipe.cookingTime} 
                      onChange={(e) => setNewFeed(prev => ({ ...prev, recipe: { ...prev.recipe, cookingTime: e.target.value } }))} 
                      required 
                      placeholder="Enter time required"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input 
                      label="Serves" 
                      name="serves" 
                      value={newFeed.recipe.serves} 
                      onChange={(e) => setNewFeed(prev => ({ ...prev, recipe: { ...prev.recipe, serves: e.target.value } }))} 
                      required 
                      placeholder="Enter serving size"
                    />
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Difficulty Level</label>
                      <select
                        value={newFeed.recipe.difficulty || 'Medium'}
                        onChange={(e) => setNewFeed(prev => ({ ...prev, recipe: { ...prev.recipe, difficulty: e.target.value } }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Ingredients <span className="text-red-500">*</span></label>
                    <textarea
                      value={newFeed.recipe.ingredients}
                      onChange={(e) => setNewFeed(prev => ({ ...prev, recipe: { ...prev.recipe, ingredients: e.target.value } }))}
                      rows={3}
                      maxLength={500}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                      placeholder="List all ingredients..."
                      required
                    />
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-gray-500">
                        {newFeed.recipe.ingredients.length}/500 characters
                      </span>
                      {newFeed.recipe.ingredients.length > 450 && (
                        <span className="text-xs text-orange-500">
                          {500 - newFeed.recipe.ingredients.length} characters remaining
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Instructions <span className="text-red-500">*</span></label>
                    <textarea
                      value={newFeed.recipe.instructions}
                      onChange={(e) => setNewFeed(prev => ({ ...prev, recipe: { ...prev.recipe, instructions: e.target.value } }))}
                      rows={4}
                      maxLength={1000}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                      placeholder="Write step-by-step instructions..."
                      required
                    />
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-gray-500">
                        {newFeed.recipe.instructions.length}/1000 characters
                      </span>
                      {newFeed.recipe.instructions.length > 900 && (
                        <span className="text-xs text-orange-500">
                          {1000 - newFeed.recipe.instructions.length} characters remaining
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Recipe Image</label>
                    <div className="space-y-3">
                      <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-indigo-400 transition-colors duration-200">
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              // Check file size (5MB for images)
                              const maxSize = 5 * 1024 * 1024;
                              if (file.size > maxSize) {
                                console.error('File too large. Maximum size: 5MB');
                                return;
                              }
                              setNewFeed(prev => ({ 
                                ...prev, 
                                recipe: { ...prev.recipe, image: file } 
                              }));
                            }
                          }}
                          className="hidden"
                          id="recipe-image-upload"
                        />
                        <label htmlFor="recipe-image-upload" className="cursor-pointer">
                          <Image className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                          <div className="text-gray-600">
                            <span className="font-medium text-indigo-600 hover:text-indigo-500">
                              Click to upload recipe image
                            </span>{' '}
                            or drag and drop
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            PNG, JPG, GIF up to 5MB
                          </div>
                        </label>
                      </div>
                      {newFeed.recipe.image && (
                        <div className="relative">
                          <img 
                            src={URL.createObjectURL(newFeed.recipe.image)} 
                            alt="Recipe Preview" 
                            className="w-full h-48 object-cover rounded-xl border-2 border-gray-200" 
                          />
                          <button
                            onClick={() => setNewFeed(prev => ({ 
                              ...prev, 
                              recipe: { ...prev.recipe, image: null } 
                            }))}
                            className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                          >
                            ×
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <Button 
                  type="submit" 
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                  disabled={!newFeed.content.trim() || (newFeed.type === 'recipe' && (!newFeed.recipe.name || !newFeed.recipe.ingredients || !newFeed.recipe.instructions))}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Feed
                </Button>
                <Button 
                  type="button" 
                  variant="secondary"
                  onClick={() => setShowCreateFeed(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Modal>
        )}

        {/* User Management Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
                <p className="text-gray-600 mt-1">Manage all registered users</p>
              </div>
            </div>

            {loadingUsers ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading users...</p>
              </div>
            ) : users.length === 0 ? (
              <Card className="p-12 text-center">
                <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No users found</p>
              </Card>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map((userItem) => (
                        <tr key={userItem.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center overflow-hidden">
                                {userItem.profilePicture ? (
                                  <img 
                                    src={imagePathService.getImageUrl(userItem.profilePicture)} 
                                    alt={userItem.username}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.style.display = 'none';
                                      e.target.nextSibling.style.display = 'flex';
                                    }}
                                  />
                                ) : null}
                                <span className={`text-white font-semibold ${userItem.profilePicture ? 'hidden' : ''}`}>
                                  {userItem.username?.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{userItem.username}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{userItem.email}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {userItem.phoneNumber || userItem.phone || 'N/A'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge variant={userItem.role === 'DELIVERY' ? 'warning' : 'secondary'}>
                              {userItem.role}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {userItem.location || userItem.address || 'N/A'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center space-x-3">
                              <button
                                onClick={() => handleEditUser(userItem)}
                                className="text-blue-600 hover:text-blue-800 transition-colors p-1 hover:bg-blue-50 rounded"
                                title="Edit user"
                              >
                                <Edit className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(userItem.id, userItem.username)}
                                className="text-red-600 hover:text-red-800 transition-colors p-1 hover:bg-red-50 rounded"
                                title="Delete user"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Edit User Modal */}
        {showEditUserModal && (
          <Modal
            isOpen={showEditUserModal}
            onClose={() => setShowEditUserModal(false)}
            title="Edit User"
          >
            <form onSubmit={handleUpdateUser} className="space-y-4">
              <Input
                label="Username"
                value={editUserData.username}
                onChange={(e) => setEditUserData({ ...editUserData, username: e.target.value })}
                required
              />
              <Input
                label="Email"
                type="email"
                value={editUserData.email}
                onChange={(e) => setEditUserData({ ...editUserData, email: e.target.value })}
                required
              />
              <Input
                label="Phone"
                value={editUserData.phone}
                onChange={(e) => setEditUserData({ ...editUserData, phone: e.target.value })}
              />
              <Input
                label="Location"
                value={editUserData.address}
                onChange={(e) => setEditUserData({ ...editUserData, address: e.target.value })}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                <select
                  value={editUserData.role}
                  onChange={(e) => setEditUserData({ ...editUserData, role: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="USER">User</option>
                  <option value="DELIVERY">Delivery</option>
                </select>
              </div>
              <div className="flex space-x-3 pt-4">
                <Button type="submit" className="flex-1">
                  Update User
                </Button>
                <Button 
                  type="button" 
                  variant="secondary"
                  onClick={() => setShowEditUserModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Modal>
        )}

        {/* Comments Tab */}
        {activeTab === 'comments' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Comments & Reviews</h2>
                <p className="text-gray-600 mt-1">Manage user comments and feedback</p>
              </div>
            </div>

            {loadingComments ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading comments...</p>
              </div>
            ) : comments.length === 0 ? (
              <Card className="p-12 text-center">
                <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No comments yet</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {comments.map((comment) => (
                  <Card key={comment.id} className="p-6">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {comment.userProfilePicture ? (
                          <img 
                            src={imagePathService.getImageUrl(comment.userProfilePicture)} 
                            alt={comment.username} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <span className={`text-white font-semibold ${comment.userProfilePicture ? 'hidden' : ''}`}>
                          {comment.username?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="mb-2">
                          <p className="text-sm font-semibold text-gray-900">{comment.username}</p>
                          <p className="text-xs text-gray-500">
                            on {comment.productName} • {new Date(comment.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <p className="text-gray-700 mb-3">{comment.content}</p>
                        <div className="flex items-center space-x-4">
                          <button className="flex items-center space-x-1 text-gray-500 hover:text-blue-600 transition-colors">
                            <ThumbsUp className="w-6 h-6" />
                            <span className="text-sm font-medium">{comment.likeCount || 0}</span>
                          </button>
                          {comment.replies?.length > 0 && (
                            <span className="flex items-center text-gray-500">
                              <MessageCircle className="w-5 h-5 mr-1" />
                              <span className="text-sm">{comment.replies.length}</span>
                            </span>
                          )}
                          <button
                            onClick={() => handleDeleteComment(comment.id)}
                            className="flex items-center space-x-1 text-gray-500 hover:text-red-600 transition-colors ml-auto"
                          >
                            <Trash2 className="w-6 h-6" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Message Box Tab */}
        {activeTab === 'messages' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Message Box</h2>
                <p className="text-gray-600 mt-1">View and manage contact form submissions</p>
              </div>
            </div>

            {loadingMessages ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading messages...</p>
              </div>
            ) : contactMessages.length === 0 ? (
              <Card className="p-12 text-center">
                <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No contact messages yet</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {contactMessages.map((message) => (
                  <Card key={message.id} className={`p-6 hover:shadow-xl transition-all duration-300 ${!message.isRead ? 'border-2 border-blue-400 bg-blue-50/30' : ''}`}>
                    <div className="flex items-start space-x-4 mb-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {message.userProfilePicture ? (
                          <img 
                            src={imagePathService.getImageUrl(message.userProfilePicture)} 
                            alt={message.name} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <span className={`text-white font-bold text-xl ${message.userProfilePicture ? 'hidden' : ''}`}>
                          {message.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="text-lg font-bold text-gray-900 truncate">{message.name || 'N/A'}</h3>
                          {!message.isRead && (
                            <Badge variant="primary" className="text-xs">New</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">
                          {new Date(message.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex items-center space-x-2 text-sm">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-700">{message.email || 'N/A'}</span>
                      </div>
                      
                      {message.phone && message.phone !== 'N/A' && (
                        <div className="flex items-center space-x-2 text-sm">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-700">{message.phone}</span>
                        </div>
                      )}

                      {message.subject && message.subject !== 'N/A' && (
                        <div className="pt-2">
                          <p className="text-xs font-semibold text-gray-500 mb-1">SUBJECT:</p>
                          <p className="text-sm font-medium text-gray-900">{message.subject}</p>
                        </div>
                      )}

                      <div className="pt-2">
                        <p className="text-xs font-semibold text-gray-500 mb-1">MESSAGE:</p>
                        <p className="text-sm text-gray-700 leading-relaxed">{message.message || 'N/A'}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      {!message.isRead ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleMarkMessageAsRead(message.id)}
                          className="text-blue-600 hover:bg-blue-50"
                        >
                          Mark as Read
                        </Button>
                      ) : (
                        <Badge variant="secondary" className="text-xs">Read</Badge>
                      )}
                      
                      <button
                        onClick={() => handleDeleteMessage(message.id)}
                        className="text-red-600 hover:text-red-800 transition-colors p-2 hover:bg-red-50 rounded-full"
                        title="Delete message"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;