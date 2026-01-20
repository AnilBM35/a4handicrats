import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, Clock, Heart, User, Bell, MapPin, Star, TrendingUp, Calendar, CreditCard, Upload, X, ChefHat, RefreshCw } from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { apiService } from '../api/apiService';
import imagePathService from '../services/imageLocation/imagePath';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState('');

  // Dynamic data state
  const [orders, setOrders] = useState([]);
  const [homeChefs, setHomeChefs] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    totalOrders: 0,
    activeOrders: 0,
    favorites: 0,
    totalSpent: 0
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || user?.phoneNumber || '',
    address: user?.address || user?.location || '',
    coordinate: user?.coordinate || '',
    description: user?.description || '',
    profilePicture: null
  });
  const [previewImage, setPreviewImage] = useState(null);

  // Close notifications dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showNotifications && !event.target.closest('.notification-dropdown') && !event.target.closest('button[title="Notifications"]')) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifications]);

  // Manual refresh function
  const handleManualRefresh = async () => {
    setRefreshing(true);
    console.log('🔄 Manual refresh triggered');
    await fetchDashboardData();
    setRefreshing(false);
  };

  // Fetch dynamic data function
  const fetchDashboardData = async () => {
    if (!user?.id) return;

    try {
      console.log('🔄 Fetching dashboard data for user:', user.id);

      // Fetch latest user profile to ensure we have updated profile picture
      try {
        const latestProfile = await apiService.getUserProfile(user.id);
        if (latestProfile && latestProfile.profilePicture) {
          console.log('🖼️ Updated profile picture from server:', latestProfile.profilePicture);
          const updatedUser = {
            ...user,
            profilePicture: latestProfile.profilePicture,
            username: latestProfile.username || user.username,
            email: latestProfile.email || user.email,
            phone: latestProfile.phoneNumber || user.phone,
            phoneNumber: latestProfile.phoneNumber || user.phoneNumber,
            address: latestProfile.location || user.address,
            location: latestProfile.location || user.location,
            coordinate: latestProfile.coordinate || user.coordinate,
            description: latestProfile.description || user.description,
          };
          setUser(updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
      } catch (profileError) {
        console.warn('⚠️ Could not fetch latest profile:', profileError);
      }

      // Fetch user's orders
      const ordersResponse = await apiService.getOrdersByUserId(user.id);
      const userOrders = ordersResponse?.data || [];
      console.log('📦 Fetched orders:', userOrders.length, userOrders);
      setOrders(userOrders);

      // Fetch home chefs
      const chefsData = await apiService.getAllChefs();
      setHomeChefs(chefsData?.slice(0, 3) || []); // Show top 3 chefs

      // Calculate stats from orders
      const totalOrders = userOrders.length;
      const activeOrders = userOrders.filter(order =>
        ['PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'PICKED_UP'].includes(order.status)
      ).length;
      const totalSpent = userOrders
        .filter(order => order.status !== 'CANCELLED') // Exclude cancelled orders from total spent
        .reduce((sum, order) => sum + (order.amount || 0), 0);

      setDashboardStats({
        totalOrders,
        activeOrders,
        favorites: homeChefs.length, // You can adjust this based on your favorites logic
        totalSpent
      });

      console.log('📊 Dashboard stats:', { totalOrders, activeOrders, totalSpent });

    } catch (error) {
      console.error('❌ Error fetching dashboard data:', error);
    }
  };

  // Fetch dynamic data on mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchDashboardData();
      setLoading(false);
    };

    loadData();

    // Also refresh when window gains focus (e.g., coming back from another tab)
    const handleFocus = () => {
      console.log('🔄 Window focused, refreshing dashboard...');
      fetchDashboardData();
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [user?.id]);

  // Auto-refresh orders and notifications every 30 seconds for real-time updates
  useEffect(() => {
    if (!user?.id) return;

    const refreshInterval = setInterval(() => {
      console.log('🔄 Auto-refreshing orders and notifications...');
      fetchDashboardData();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(refreshInterval);
  }, [user?.id]);

  // Reset form when modal opens
  const handleEditProfile = () => {
    setFormData({
      username: user?.username || '',
      email: user?.email || '',
      phone: user?.phone || user?.phoneNumber || '',
      address: user?.address || user?.location || '',
      coordinate: user?.coordinate || '',
      description: user?.description || '',
      profilePicture: null
    });
    // Show current profile picture as preview if it exists
    if (user?.profilePicture) {
      setPreviewImage(imagePathService.getImageUrl(user.profilePicture));
    } else {
      setPreviewImage(null);
    }
    setUpdateMessage('');
    setIsEditModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        profilePicture: file
      }));

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewImage(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    setUpdateMessage('');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('username', formData.username);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('address', formData.address);

      // Only send coordinate if it's not empty
      if (formData.coordinate && formData.coordinate.trim() !== '') {
        formDataToSend.append('coordinate', formData.coordinate);
      }
      // If empty, just don't send it (optional field)

      formDataToSend.append('description', formData.description || '');

      if (formData.profilePicture) {
        formDataToSend.append('profilePicture', formData.profilePicture);
      }

      console.log('📤 Sending profile update request for user:', user.id);
      console.log('📦 FormData contents:');
      for (let pair of formDataToSend.entries()) {
        if (pair[1] instanceof File) {
          console.log(`  ${pair[0]}: [File] ${pair[1].name} (${pair[1].size} bytes)`);
        } else {
          console.log(`  ${pair[0]}: ${pair[1]}`);
        }
      }

      const response = await apiService.updateUserProfile(user.id, formDataToSend);

      console.log('✅ Profile update response:', response);

      if (response.status === 'success') {
        // Force fetch the latest profile data to ensure we have the updated image
        console.log('🔄 Fetching latest profile data...');
        const latestProfile = await apiService.getUserProfile(user.id);
        console.log('📥 Latest profile data:', latestProfile);

        // Update user in context with latest data
        const updatedUser = {
          ...user,
          username: latestProfile.username || formData.username,
          email: latestProfile.email || formData.email,
          phone: latestProfile.phoneNumber || formData.phone,
          phoneNumber: latestProfile.phoneNumber || formData.phone,
          address: latestProfile.location || formData.address,
          location: latestProfile.location || formData.address,
          coordinate: latestProfile.coordinate || formData.coordinate,
          description: latestProfile.description || formData.description,
          profilePicture: latestProfile.profilePicture || response.data?.profilePicture
        };

        console.log('💾 Updating user in context and localStorage:', updatedUser);
        setUser(updatedUser);

        // Also update localStorage
        localStorage.setItem('user', JSON.stringify(updatedUser));

        toast.success('Profile updated successfully!', {
          position: 'top-right',
          autoClose: 2000,
        });

        setUpdateMessage('Profile updated successfully!');

        // Reload the page to ensure images are refreshed
        setTimeout(() => {
          setIsEditModalOpen(false);
          window.location.reload();
        }, 1500);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setUpdateMessage(error.message || 'Failed to update profile. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Helper functions (moved before usage to avoid temporal dead zone)
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'DELIVERED': return 'success';
      case 'PICKED_UP': return 'primary';
      case 'PREPARING': case 'READY': return 'warning';
      case 'CANCELLED': return 'error';
      default: return 'secondary';
    }
  };

  // Check if order is trackable
  const isOrderTrackable = (status) => {
    return ['PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'PICKED_UP'].includes(status);
  };

  // Dynamic stats
  // Calculate total items ordered
  const totalItemsOrdered = orders.reduce((total, order) => {
    return total + (order.orderItems?.length || 0);
  }, 0);

  // Prepare notifications from recent active order updates
  const activeOrderStatuses = ['CONFIRMED', 'PREPARING', 'READY', 'PICKED_UP'];
  const notifications = orders
    .filter(order => activeOrderStatuses.includes(order.status))
    .slice(0, 5)
    .map((order, index) => {
      let statusMessage = '';
      switch (order.status) {
        case 'CONFIRMED':
          statusMessage = 'Your order has been confirmed!';
          break;
        case 'PREPARING':
          statusMessage = 'Your order is being prepared';
          break;
        case 'READY':
          statusMessage = 'Your order is ready for pickup!';
          break;
        case 'PICKED_UP':
          statusMessage = 'Your order is on the way!';
          break;
        default:
          statusMessage = `Your order status: ${order.status}`;
      }
      return {
        id: order.id,
        title: `Order #${order.id}`,
        message: statusMessage,
        time: formatTime(order.createdAt || order.orderDate),
        status: order.status,
        read: false,
        index
      };
    });

  const unreadCount = notifications.length; // All active orders are unread

  const statsData = [
    {
      icon: ShoppingBag,
      label: 'Total Orders',
      value: loading ? '-' : dashboardStats.totalOrders.toString(),
      change: '+12%',
      color: 'bg-gradient-to-r from-blue-500 to-indigo-600'
    },
    {
      icon: Clock,
      label: 'Active Orders',
      value: loading ? '-' : dashboardStats.activeOrders.toString(),
      change: `+${dashboardStats.activeOrders}`,
      color: 'bg-orange-500'
    },
    {
      icon: ShoppingBag,
      label: 'Products Ordered',
      value: loading ? '-' : totalItemsOrdered.toString(),
      change: '+3',
      color: 'bg-blue-500'
    },
    {
      icon: CreditCard,
      label: 'Total Spent',
      value: loading ? '-' : `NRs.${dashboardStats.totalSpent.toFixed(0)}`,
      change: '+18%',
      color: 'bg-blue-500'
    }
  ];

  // Format orders for display
  // Navigation functions
  const handleTrackOrder = (orderId) => {
    console.log('Tracking order with ID:', orderId);
    navigate(`/order-tracking/${orderId}`);
  };

  const handleReorder = (order) => {
    // TODO: Implement reorder functionality
    console.log('Reordering:', order);
    // You can navigate to menu or stores page with the specific chef
  };

  const handleTrackActiveOrders = () => {
    const activeOrdersCount = dashboardStats.activeOrders;
    if (activeOrdersCount > 0) {
      navigate('/my-orders', { state: { filter: 'active' } });
    } else {
      navigate('/my-orders');
    }
  };

  // Recent orders (last 3 orders)
  const recentOrders = orders.slice(0, 3).map(order => ({
    id: order.id || order.orderId,
    orderNumber: order.id || order.orderId,
    items: order.orderItems?.map(item => item.product?.name || item.foodItem?.name || 'Product') || ['Order Items'],
    itemsDetailed: order.orderItems || [],
    total: order.amount || 0,
    status: order.status || 'Unknown',
    statusColor: getStatusColor(order.status),
    date: formatDate(order.createdAt || order.orderDate),
    time: formatTime(order.createdAt || order.orderDate),
    image: order.orderItems?.[0]?.product?.imagePaths?.[0]
      ? imagePathService.getImageUrl(order.orderItems[0].product.imagePaths[0])
      : order.orderItems?.[0]?.product?.imagePath
        ? imagePathService.getImageUrl(order.orderItems[0].product.imagePath)
        : order.orderItems?.[0]?.foodItem?.imagePath
          ? imagePathService.getImageUrl(order.orderItems[0].foodItem.imagePath)
          : 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=150'
  }));

  // Format home chefs for favorite restaurants section
  const favoriteRestaurants = homeChefs.map(chef => ({
    id: chef.id,
    name: chef.username,
    cuisine: chef.description || 'Homemade Specialties',
    rating: 4.7, // You can add rating to chef model later
    deliveryTime: '25-35 min',
    image: chef.profilePicture
      ? imagePathService.getImageUrl(chef.profilePicture)
      : 'https://images.pexels.com/photos/769289/pexels-photo-769289.jpeg?auto=compress&cs=tinysrgb&w=200'
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {user?.name}! 👋
              </h1>
              <p className="text-gray-600 mt-1">Ready to explore our handcrafted products?</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-3 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors duration-200"
                  title="Notifications"
                >
                  <Bell className="w-6 h-6" />
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="notification-dropdown absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 max-h-96 overflow-y-auto">
                    <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                      <h3 className="font-bold text-gray-900">Notifications</h3>
                      <button
                        onClick={() => setShowNotifications(false)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-gray-500">
                        <Bell className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                        <p>No notifications yet</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-100">
                        {notifications.map((notification, index) => (
                          <div
                            key={`${notification.id}-${index}`}
                            className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                            onClick={() => {
                              setShowNotifications(false);
                              navigate('/my-orders');
                            }}
                          >
                            <div className="flex items-start space-x-3">
                              <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${notification.status === 'DELIVERED' ? 'bg-green-500' :
                                notification.status === 'CANCELLED' ? 'bg-red-500' :
                                  notification.status === 'CONFIRMED' ? 'bg-blue-500' :
                                    'bg-orange-500'
                                }`}></div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-900 text-sm truncate">
                                  {notification.title}
                                </p>
                                <p className="text-gray-600 text-sm mt-1">
                                  {notification.message}
                                </p>
                                <p className="text-gray-400 text-xs mt-1">
                                  {notification.time}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="p-3 border-t border-gray-200 text-center">
                      <button
                        onClick={() => {
                          setShowNotifications(false);
                          navigate('/my-orders');
                        }}
                        className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                      >
                        View All Orders →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {statsData.map((stat, index) => (
                <Card key={index} className="p-6" hover>
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 ${stat.color} rounded-2xl flex items-center justify-center`}>
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex items-center space-x-1 text-blue-600">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-sm font-medium">{stat.change}</span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-gray-600 text-sm">{stat.label}</p>
                  </div>
                </Card>
              ))}
            </div>

            {/* Recent Orders */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Recent Orders</h2>
                <Button variant="outline" onClick={() => navigate('/my-orders')}>View All</Button>
              </div>
              <div className="space-y-4">
                {loading ? (
                  // Loading skeleton
                  Array.from({ length: 3 }).map((_, index) => (
                    <Card key={index} className="p-6 border border-gray-100">
                      <div className="flex items-center space-x-4">
                        <div className="w-20 h-20 rounded-2xl bg-gray-200 animate-pulse"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2"></div>
                          <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4"></div>
                          <div className="h-3 bg-gray-200 rounded animate-pulse w-1/4"></div>
                        </div>
                        <div className="text-right space-y-2">
                          <div className="h-6 bg-gray-200 rounded animate-pulse w-16"></div>
                          <div className="h-4 bg-gray-200 rounded animate-pulse w-12"></div>
                        </div>
                      </div>
                    </Card>
                  ))
                ) : recentOrders.length === 0 ? (
                  // Empty state
                  <div className="text-center py-12">
                    <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-600 mb-2">No orders yet</h3>
                    <p className="text-gray-500 mb-6">Start exploring our amazing handicraft products!</p>
                    <div className="flex space-x-3 justify-center">
                      <Button onClick={() => navigate('/products')}>
                        Browse Products
                      </Button>
                      <Button variant="outline" onClick={() => navigate('/my-orders')}>
                        View Order History
                      </Button>
                    </div>
                  </div>
                ) : (
                  recentOrders.map((order, index) => (
                    <Card key={order.id || index} className="p-6 border border-gray-100" hover>
                      <div className="flex items-center space-x-4">
                        <img
                          src={order.image}
                          alt="Product"
                          className="w-20 h-20 rounded-2xl object-cover"
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="text-lg font-bold text-gray-900">Order #{order.orderNumber}</h3>
                              <p className="text-gray-600 mb-2 font-medium">{order.items.join(', ')}</p>
                              <div className="flex items-center space-x-4 text-sm text-gray-500">
                                <div className="flex items-center space-x-1">
                                  <Calendar className="w-4 h-4" />
                                  <span>{order.date}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Clock className="w-4 h-4" />
                                  <span>{order.time}</span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xl font-bold text-gray-900">NRs.{order.total.toFixed(2)}</p>
                              <p className="text-xs text-gray-500 mt-1">{order.itemsDetailed.length} item(s)</p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between mt-4">
                            <Badge variant={order.statusColor}>
                              {order.status}
                            </Badge>
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleReorder(order)}
                              >
                                Reorder
                              </Button>
                              {isOrderTrackable(order.status) && (
                                <Button
                                  size="sm"
                                  onClick={() => handleTrackOrder(order.id)}
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  <Clock className="w-3 h-3 mr-1" />
                                  Track Order
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Profile Card */}
            <Card className="p-6">
              <div className="text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden">
                  {user?.profilePicture ? (
                    <img
                      src={imagePathService.getImageUrl(user.profilePicture)}
                      alt={user?.username || 'Profile'}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        console.error('Failed to load profile picture:', user.profilePicture);
                        e.target.style.display = 'none';
                        e.target.nextSibling.classList.remove('hidden');
                        e.target.nextSibling.classList.add('flex');
                      }}
                    />
                  ) : null}
                  <User className={`w-12 h-12 text-white ${user?.profilePicture ? 'hidden' : 'flex'}`} />
                </div>
                <h3 className="text-xl font-bold text-gray-900">{user?.username || user?.name}</h3>
                <p className="text-gray-600 mb-2">{user?.email}</p>
                <Badge variant="success" className="mb-4">Premium Member</Badge>
                <Button className="w-full" onClick={handleEditProfile}>
                  Edit Profile
                </Button>
              </div>
            </Card>

          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Profile"
        maxWidth="max-w-2xl"
      >
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 -m-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="relative group">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border-2 border-white/30 overflow-hidden">
                {previewImage ? (
                  <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                ) : user?.profilePicture ? (
                  <img src={imagePathService.getImageUrl(user.profilePicture)} alt="Current" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-10 h-10 text-white/70" />
                )}
              </div>
              <label className="absolute -bottom-2 -right-2 bg-white text-blue-600 p-2 rounded-lg shadow-lg cursor-pointer transform hover:scale-110 transition-transform">
                <Upload className="w-4 h-4" />
                <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
              </label>
            </div>
            <div className="text-white">
              <h3 className="text-xl font-bold">{user?.username || 'User Profile'}</h3>
              <p className="text-blue-100 text-sm">Update your information below</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Username"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              required
              className="bg-gray-50 border-gray-100"
            />
            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              className="bg-gray-50 border-gray-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Phone Number"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              className="bg-gray-50 border-gray-100"
            />
            <Input
              label="Coordinates"
              name="coordinate"
              value={formData.coordinate}
              onChange={handleInputChange}
              placeholder="e.g. 27.7172, 85.3240"
              className="bg-gray-50 border-gray-100"
            />
          </div>

          <Input
            label="Home Address"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            className="bg-gray-50 border-gray-100"
          />

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">About You</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              placeholder="Tell us about yourself..."
              className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none font-sans"
            />
          </div>

          {updateMessage && (
            <div className={`p-4 rounded-xl text-sm font-medium ${updateMessage.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
              }`}>
              {updateMessage}
            </div>
          )}

          <div className="flex gap-4 pt-4 border-t border-gray-100">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsEditModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isUpdating}
              className="flex-1 relative overflow-hidden group"
            >
              <span className={`flex items-center justify-center ${isUpdating ? 'opacity-0' : 'opacity-100'}`}>
                {isUpdating ? 'Updating...' : 'Save Changes'}
              </span>
              {isUpdating && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <RefreshCw className="w-5 h-5 animate-spin" />
                </div>
              )}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Dashboard;