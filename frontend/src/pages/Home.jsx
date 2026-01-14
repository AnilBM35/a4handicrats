import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Play, MapPin, Star, Scissors, Clock, Gift, ShoppingBag, ArrowRight, Truck, Shield, Heart, Plus, Eye } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { toast } from 'react-toastify';
import { apiService } from '../api/apiService';
import imagePathService from '../services/imageLocation/imagePath';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Banner from '../components/ui/Banner';

const Home = () => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { toggleFavorite, isFavorite } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();
  const [banner, setBanner] = useState({ show: false, type: '', message: '' });
  const [featuredItems, setFeaturedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Check for unauthorized access error from route protection
  useEffect(() => {
    if (location.state?.error) {
      toast.error(location.state.error, { 
        autoClose: 4000,
        position: 'top-center' 
      });
      // Clear the error from location state
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  // Fetch featured products from API
  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        const response = await apiService.getAllProducts();
        const items = Array.isArray(response?.data?.data)
          ? response.data.data
          : Array.isArray(response)
          ? response
          : [];
        
        // Get only first 4 products as featured
        const featured = items.slice(0, 4).map(item => ({
          id: item.id,
          name: item.name,
          price: item.price || item.originalPrice * (1 - (item.discountPercentage || 0) / 100),
          originalPrice: item.originalPrice,
          image: item.imagePath ? imagePathService.getImageUrl(item.imagePath) : 'https://images.unsplash.com/photo-1529958030586-3aae4ca485ff?auto=format&fit=crop&w=400',
          chef: item.user?.username || 'A4 Handicraft',
          rating: 4.8,
          preparationTime: item.preparationTime || '2-3 days',
          serves: item.material || 'Premium Quality',
          description: item.description
        }));
        
        setFeaturedItems(featured);
      } catch (err) {
        console.error('Error fetching products:', err);
        // Set empty array on error
        setFeaturedItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  const showBanner = (type, message) => {
    setBanner({ show: true, type, message });
    setTimeout(() => setBanner({ show: false, type: '', message: '' }), 3000);
  };

  const handleProductClick = (item) => {
    // Navigate to product detail page
    navigate(`/product/${item.id}`);
  };

  const handleAddToCart = async (item) => {
    // If not authenticated, save current page and redirect to login
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart', { autoClose: 3000 });
      // Save current page URL to redirect back after login
      localStorage.setItem('redirectAfterLogin', window.location.pathname);
      setTimeout(() => {
        navigate('/login');
      }, 1500);
      return;
    }
    
    try {
      // CartContext will handle adding to cart
      await addToCart(item);
    } catch (err) {
      // Error already handled in CartContext with toast
      console.error('Error adding to cart:', err);
    }
  };

  const specialOffers = [
    {
      title: 'Festival Collection',
      description: '3 Traditional Hats Bundle - Dhaka, Bhadgaule & Sherpa',
      originalPrice: 1500.00,
      discountedPrice: 1099.00,
      discount: 27,
      category: 'festival',
      image: 'https://images.unsplash.com/photo-1529958030586-3aae4ca485ff?auto=format&fit=crop&w=400'
    },
    {
      title: 'Winter Special',
      description: 'Premium Woolen Hat + Scarf Combo',
      originalPrice: 800.00,
      discountedPrice: 599.00,
      discount: 25,
      category: 'winter',
      image: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=400'
    },
    {
      title: 'First Order 50% Off',
      description: 'New customers get 50% discount on first purchase',
      originalPrice: 600.00,
      discountedPrice: 300.00,
      discount: 50,
      category: 'first-order',
      image: 'https://images.unsplash.com/photo-1514327605112-b887c0e61c0a?auto=format&fit=crop&w=400'
    }
  ];

  return (
    <div className="bg-white">
      {banner.show && (
        <Banner 
          type={banner.type} 
          message={banner.message} 
          onClose={() => setBanner({ show: false, type: '', message: '' })}
        />
      )}

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-indigo-50/30 py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-10 animate-fade-in">
              <div className="space-y-6">
                <Badge variant="primary" size="md" className="animate-bounce-gentle">
                  🎨 #1 Handicraft Products Store
                </Badge>
                <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 leading-tight">
                  Premium<br />
                  Handicraft <span className="text-blue-600 relative">
                    Products
                    <div className="absolute -bottom-2 left-0 w-full h-3 bg-blue-200 opacity-60 rounded-full"></div>
                  </span>
                </h1>
                <p className="text-xl text-gray-600 leading-relaxed max-w-xl">
                  Discover unique, handcrafted products with premium quality. 
                  Each piece is carefully selected for excellence.
                </p>
              </div>
              
              <div className="flex flex-wrap gap-4">
                <Link to="/products">
                  <Button size="lg" className="group">
                    Shop Collection
                    <ShoppingBag className="ml-2 group-hover:scale-110 transition-transform" size={20} />
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-8 pt-8">
                <div className="text-center lg:text-left">
                  <div className="text-3xl font-bold text-gray-900">500+</div>
                  <div className="text-sm text-gray-600">Quality Products</div>
                </div>
                <div className="text-center lg:text-left">
                  <div className="text-3xl font-bold text-gray-900">24/7</div>
                  <div className="text-sm text-gray-600">Support</div>
                </div>
                <div className="text-center lg:text-left">
                  <div className="text-3xl font-bold text-gray-900">5000+</div>
                  <div className="text-sm text-gray-600">Happy Customers</div>
                </div>
              </div>
            </div>

            <div className="relative lg:h-[600px] animate-slide-in">
              <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1529958030586-3aae4ca485ff?auto=format&fit=crop&w=800" 
                  alt="Traditional Handicraft Hats" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute top-8 right-8 bg-white rounded-2xl p-6 shadow-xl animate-float z-20">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 p-3 rounded-xl">
                    <Scissors className="text-blue-600" size={24} />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">100%</div>
                    <div className="text-sm text-gray-600">Quality</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="primary" size="md" className="mb-4">Featured Collection</Badge>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">Popular Hats</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Handpicked selection of our most loved handicraft hats
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-lg text-gray-600">Loading featured products...</p>
            </div>
          ) : featuredItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-lg text-gray-600 mb-4">No products available yet</p>
              <p className="text-sm text-gray-500">Admin needs to add products first</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {featuredItems.map((item) => (
                <Card key={item.id} className="group hover:shadow-2xl transition-shadow duration-300">
                  <div 
                    className="relative overflow-hidden rounded-t-2xl cursor-pointer"
                    onClick={() => handleProductClick(item)}
                  >
                    <img 
                      src={item.image} 
                      alt={item.name}
                      className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <Badge 
                      variant="success" 
                      className="absolute top-4 left-4"
                    >
                      {Math.round((1 - item.price / item.originalPrice) * 100)}% OFF
                    </Badge>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(item);
                      }}
                      className="absolute top-4 right-4 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors duration-200"
                    >
                      <Heart 
                        className={`w-5 h-5 transition-colors ${
                          isFavorite(item.id) 
                            ? 'text-red-500 fill-red-500' 
                            : 'text-gray-600 hover:text-red-500'
                        }`} 
                      />
                    </button>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{item.name}</h3>
                    <p className="text-sm text-gray-600 flex items-center gap-2">
                      <Scissors size={16} className="text-blue-600" />
                      {item.chef}
                    </p>
                      </div>
                      <div className="flex items-center gap-1 bg-blue-50 px-3 py-1 rounded-full">
                        <Star size={16} className="fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-semibold">{item.rating}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Clock size={16} />
                        {item.preparationTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <Gift size={16} />
                        {item.serves}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-gray-900">Rs. {item.price.toFixed(2)}</span>
                        <span className="text-sm text-gray-400 line-through">Rs. {item.originalPrice.toFixed(2)}</span>
                      </div>
                      <Button 
                        onClick={() => navigate(`/product/${item.id}`)}
                        className="group"
                      >
                        <Eye size={18} className="mr-1" />
                        View Details
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link to="/products">
              <Button size="lg" variant="outline" className="group">
                View All Products
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={20} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Special Offers */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="danger" size="md" className="mb-4">🎁 Limited Time</Badge>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">Special Bundles</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Save more with our exclusive hat collections
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {specialOffers.map((offer, index) => (
              <Card 
                key={index} 
                className="group hover:shadow-2xl transition-shadow duration-300 relative overflow-hidden cursor-pointer"
                onClick={() => navigate(`/offers?category=${offer.category}`)}
              >
                <Badge 
                  variant="danger" 
                  className="absolute top-4 right-4 z-10"
                >
                  {offer.discount}% OFF
                </Badge>
                <div className="relative overflow-hidden rounded-t-2xl">
                  <img 
                    src={offer.image} 
                    alt={offer.title}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 space-y-4">
                  <h3 className="text-xl font-bold text-gray-900">{offer.title}</h3>
                  <p className="text-sm text-gray-600">{offer.description}</p>
                  <div className="flex items-baseline gap-2 pt-2">
                    <span className="text-2xl font-bold text-gray-900">Rs. {offer.discountedPrice.toFixed(2)}</span>
                    <span className="text-sm text-gray-400 line-through">Rs. {offer.originalPrice.toFixed(2)}</span>
                  </div>
                  <Button 
                    variant="primary" 
                    className="w-full group"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/offers?category=${offer.category}`);
                    }}
                  >
                    Shop Now
                    <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={18} />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center group">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-2xl mb-6 group-hover:scale-110 transition-transform">
                <Truck className="text-blue-600" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Fast Delivery</h3>
              <p className="text-gray-600">
                Quick and reliable delivery to your doorstep
              </p>
            </div>
            
            <div className="text-center group">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-indigo-100 rounded-2xl mb-6 group-hover:scale-110 transition-transform">
                <Shield className="text-indigo-600" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Premium Quality</h3>
              <p className="text-gray-600">
                100% genuine products with quality guarantee
              </p>
            </div>
            
            <div className="text-center group">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-2xl mb-6 group-hover:scale-110 transition-transform">
                <Heart className="text-blue-600" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Customer Care</h3>
              <p className="text-gray-600">
                Dedicated support team available 24/7
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl lg:text-5xl font-bold mb-6">
            Ready to Shop Premium Handicrafts?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Explore our collection of quality handicraft products
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/products">
              <Button size="lg" variant="secondary" className="group">
                Browse Collection
                <ShoppingBag className="ml-2 group-hover:scale-110 transition-transform" size={20} />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
