import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Clock, Star, Plus, Gift, Percent, Tag, Calendar, Users, ShoppingBag, Heart, ShoppingCart, Scissors, Package } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Banner from '../../components/ui/Banner';

const Offers = () => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [banner, setBanner] = useState({ show: false, type: '', message: '' });
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Read category from URL parameter
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [searchParams]);

  const showBanner = (type, message) => {
    setBanner({ show: true, type, message });
    setTimeout(() => setBanner({ show: false, type: '', message: '' }), 3000);
  };

  const categories = [
    { id: 'all', name: 'All Offers', count: 12 },
    { id: 'festival', name: 'Festival Special', count: 4 },
    { id: 'winter', name: 'Winter Special', count: 4 },
    { id: 'first-order', name: 'First Order', count: 4 }
  ];

  const offers = [
    // Festival Special Offers
    {
      id: 1,
      type: 'festival',
      title: 'Festival Collection Bundle',
      description: '3 Traditional Hats Bundle - Dhaka Topi, Bhadgaule Topi & Sherpa Hat. Perfect for cultural celebrations!',
      originalPrice: 1500,
      discountedPrice: 1099,
      discount: 27,
      image: 'https://images.unsplash.com/photo-1529958030586-3aae4ca485ff?auto=format&fit=crop&w=500',
      artisan: 'Himalayan Crafts',
      rating: 4.9,
      reviews: 156,
      material: 'Silk & Cotton',
      craftingTime: '5-7 days',
      items: [
        { name: 'Dhaka Topi (Traditional)', quantity: 1, price: 450 },
        { name: 'Bhadgaule Topi', quantity: 1, price: 500 },
        { name: 'Sherpa Wool Hat', quantity: 1, price: 550 }
      ],
      validUntil: '2026-04-30',
      isPopular: true,
      tags: ['Festival Pack', 'Traditional', 'Cultural']
    },
    {
      id: 2,
      type: 'festival',
      title: 'Dashain Special Collection',
      description: 'Celebrate Dashain with our premium festival hat collection featuring authentic Nepali designs',
      originalPrice: 1200,
      discountedPrice: 899,
      discount: 25,
      image: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=500',
      artisan: 'Heritage Handicrafts',
      rating: 4.8,
      reviews: 89,
      material: 'Premium Cotton',
      craftingTime: '3-5 days',
      items: [
        { name: 'Newari Traditional Hat', quantity: 1, price: 600 },
        { name: 'Colorful Dhaka Topi', quantity: 2, price: 400 },
        { name: 'Gift Box Packaging', quantity: 1, price: 200 }
      ],
      validUntil: '2026-10-15',
      isPopular: true,
      tags: ['Dashain', 'Premium', 'Gift Ready']
    },
    {
      id: 3,
      type: 'festival',
      title: 'Tihar Festival Bundle',
      description: 'Light up your Tihar celebration with our special hat collection with traditional motifs',
      originalPrice: 900,
      discountedPrice: 675,
      discount: 25,
      image: 'https://images.unsplash.com/photo-1514327605112-b887c0e61c0a?auto=format&fit=crop&w=500',
      artisan: 'Traditional Artisans',
      rating: 4.7,
      reviews: 124,
      material: 'Silk & Wool Mix',
      craftingTime: '4-6 days',
      items: [
        { name: 'Embroidered Festival Hat', quantity: 2, price: 500 },
        { name: 'Decorative Topi Set', quantity: 1, price: 400 }
      ],
      validUntil: '2026-11-15',
      isPopular: false,
      tags: ['Tihar', 'Embroidered', 'Festive']
    },
    {
      id: 4,
      type: 'festival',
      title: 'Cultural Heritage Pack',
      description: 'Preserve tradition with our authentic cultural hat collection from different regions of Nepal',
      originalPrice: 1800,
      discountedPrice: 1350,
      discount: 25,
      image: 'https://images.unsplash.com/photo-1529958030586-3aae4ca485ff?auto=format&fit=crop&w=500',
      artisan: 'Mountain Artisans Co-op',
      rating: 4.9,
      reviews: 201,
      material: 'Multi-Material',
      craftingTime: '7-10 days',
      items: [
        { name: 'Mustang Traditional Hat', quantity: 1, price: 650 },
        { name: 'Tamang Jhingre Topi', quantity: 1, price: 600 },
        { name: 'Tharu Traditional Hat', quantity: 1, price: 550 }
      ],
      validUntil: '2026-12-31',
      isPopular: true,
      tags: ['Heritage', 'Multi-Cultural', 'Authentic']
    },

    // Winter Special Offers
    {
      id: 5,
      type: 'winter',
      title: 'Winter Warmth Combo',
      description: 'Premium Woolen Hat + Scarf + Gloves Combo. Stay warm and stylish this winter!',
      originalPrice: 800,
      discountedPrice: 599,
      discount: 25,
      image: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=500',
      artisan: 'Mountain Weavers',
      rating: 4.8,
      reviews: 234,
      material: 'Pure Wool',
      craftingTime: '3-4 days',
      items: [
        { name: 'Woolen Winter Cap', quantity: 1, price: 350 },
        { name: 'Matching Wool Scarf', quantity: 1, price: 300 },
        { name: 'Wool Gloves Pair', quantity: 1, price: 150 }
      ],
      validUntil: '2026-02-28',
      isPopular: true,
      tags: ['Winter', 'Warm', 'Complete Set']
    },
    {
      id: 6,
      type: 'winter',
      title: 'Sherpa Wool Collection',
      description: 'Authentic Sherpa wool hats collection - thick, warm and perfect for extreme cold',
      originalPrice: 1000,
      discountedPrice: 750,
      discount: 25,
      image: 'https://images.unsplash.com/photo-1514327605112-b887c0e61c0a?auto=format&fit=crop&w=500',
      artisan: 'Himalayan Weavers',
      rating: 4.9,
      reviews: 178,
      material: 'Sherpa Wool',
      craftingTime: '5-7 days',
      items: [
        { name: 'Sherpa Wool Hat', quantity: 2, price: 600 },
        { name: 'Thick Winter Balaclava', quantity: 1, price: 400 }
      ],
      validUntil: '2026-03-15',
      isPopular: true,
      tags: ['Sherpa', 'Extra Warm', 'Premium']
    },
    {
      id: 7,
      type: 'winter',
      title: 'Family Winter Bundle',
      description: 'Winter hats for the whole family! 2 Adult + 2 Kids winter caps with matching designs',
      originalPrice: 1200,
      discountedPrice: 899,
      discount: 25,
      image: 'https://images.unsplash.com/photo-1529958030586-3aae4ca485ff?auto=format&fit=crop&w=500',
      artisan: 'Family Crafts Nepal',
      rating: 4.7,
      reviews: 145,
      material: 'Soft Wool Blend',
      craftingTime: '4-6 days',
      items: [
        { name: 'Adult Winter Cap', quantity: 2, price: 700 },
        { name: 'Kids Winter Cap', quantity: 2, price: 500 }
      ],
      validUntil: '2026-02-28',
      isPopular: false,
      tags: ['Family Pack', 'All Sizes', 'Matching']
    },
    {
      id: 8,
      type: 'winter',
      title: 'Alpine Explorer Set',
      description: 'Professional-grade winter gear for trekkers and mountaineers',
      originalPrice: 1500,
      discountedPrice: 1125,
      discount: 25,
      image: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=500',
      artisan: 'Trek Gear Artisans',
      rating: 4.9,
      reviews: 267,
      material: 'Technical Wool',
      craftingTime: '5-7 days',
      items: [
        { name: 'Trekking Wool Hat', quantity: 1, price: 500 },
        { name: 'Windproof Balaclava', quantity: 1, price: 600 },
        { name: 'Neck Warmer', quantity: 1, price: 400 }
      ],
      validUntil: '2026-03-31',
      isPopular: true,
      tags: ['Trekking', 'Professional', 'Windproof']
    },

    // First Order Offers
    {
      id: 9,
      type: 'first-order',
      title: 'First Order 50% Off',
      description: 'New to A4 Handicraft? Get 50% off on your first purchase! Try our authentic handcrafted hats',
      originalPrice: 600,
      discountedPrice: 300,
      discount: 50,
      image: 'https://images.unsplash.com/photo-1514327605112-b887c0e61c0a?auto=format&fit=crop&w=500',
      artisan: 'Multiple Artisans',
      rating: 4.7,
      reviews: 0,
      material: 'Various',
      craftingTime: 'Varies',
      items: [
        { name: 'Any hat from our collection', quantity: 1, price: 600 }
      ],
      validUntil: '2026-12-31',
      isPopular: true,
      tags: ['New User', 'Best Deal', 'Limited Time']
    },
    {
      id: 10,
      type: 'first-order',
      title: 'Welcome Starter Pack',
      description: 'New customer special! 2 Traditional hats at 40% discount to start your collection',
      originalPrice: 900,
      discountedPrice: 540,
      discount: 40,
      image: 'https://images.unsplash.com/photo-1529958030586-3aae4ca485ff?auto=format&fit=crop&w=500',
      artisan: 'Traditional Crafts',
      rating: 4.8,
      reviews: 89,
      material: 'Cotton & Silk',
      craftingTime: '3-5 days',
      items: [
        { name: 'Traditional Dhaka Topi', quantity: 1, price: 450 },
        { name: 'Casual Cotton Cap', quantity: 1, price: 450 }
      ],
      validUntil: '2026-12-31',
      isPopular: true,
      tags: ['Welcome Pack', 'Starter Set', 'Great Value']
    },
    {
      id: 11,
      type: 'first-order',
      title: 'First Purchase Bundle',
      description: 'Start your handicraft journey with 3 beautiful hats at unbeatable first-time customer price',
      originalPrice: 1200,
      discountedPrice: 720,
      discount: 40,
      image: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=500',
      artisan: 'Artisan Collective',
      rating: 4.9,
      reviews: 112,
      material: 'Mixed Premium',
      craftingTime: '4-6 days',
      items: [
        { name: 'Silk Dhaka Topi', quantity: 1, price: 500 },
        { name: 'Cotton Casual Hat', quantity: 1, price: 400 },
        { name: 'Woolen Winter Cap', quantity: 1, price: 300 }
      ],
      validUntil: '2026-12-31',
      isPopular: false,
      tags: ['First Timer', 'Variety Pack', 'Premium']
    },
    {
      id: 12,
      type: 'first-order',
      title: 'Newcomer Special Deal',
      description: 'Welcome offer! Premium handcrafted hat with free gift wrapping for first-time customers',
      originalPrice: 500,
      discountedPrice: 300,
      discount: 40,
      image: 'https://images.unsplash.com/photo-1514327605112-b887c0e61c0a?auto=format&fit=crop&w=500',
      artisan: 'Master Craftsmen',
      rating: 4.8,
      reviews: 156,
      material: 'Premium Silk',
      craftingTime: '2-3 days',
      items: [
        { name: 'Premium Silk Hat', quantity: 1, price: 450 },
        { name: 'Gift Wrapping', quantity: 1, price: 50 }
      ],
      validUntil: '2026-12-31',
      isPopular: true,
      tags: ['Newcomer', 'Gift Ready', 'Premium Silk']
    }
  ];

  const filteredOffers = offers.filter(offer => 
    selectedCategory === 'all' || offer.type === selectedCategory
  );

  const handleAddComboToCart = (offer) => {
    // Check if user is authenticated
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart', { autoClose: 3000 });
      localStorage.setItem('redirectAfterLogin', window.location.pathname + window.location.search);
      setTimeout(() => {
        navigate('/login');
      }, 1500);
      return;
    }

    // Add the combo as a single item with all details
    const comboItem = {
      id: `combo-${offer.id}`,
      name: offer.title,
      price: offer.discountedPrice,
      originalPrice: offer.originalPrice,
      image: offer.image,
      artisan: offer.artisan,
      rating: offer.rating,
      craftingTime: offer.craftingTime,
      material: offer.material,
      isCombo: true,
      comboItems: offer.items
    };
    
    addToCart(comboItem);
    toast.success(`${offer.title} added to cart!`, { autoClose: 2000 });
  };

  const calculateSavings = (original, discounted) => {
    return original - discounted;
  };

  const getDaysLeft = (validUntil) => {
    const today = new Date();
    const endDate = new Date(validUntil);
    const diffTime = endDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      {banner.show && (
        <Banner 
          type={banner.type} 
          message={banner.message} 
          onClose={() => setBanner({ show: false, type: '', message: '' })}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="text-center mb-6 sm:mb-8">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 sm:mb-4">
              🎉 Special <span className="text-blue-600">Offers</span> & Bundles
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto px-4">
              Save big with our exclusive handicraft bundles and limited-time discounts on authentic handmade hats
            </p>
          </div>

          {/* Stats Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <Card className="p-4 sm:p-6 text-center bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <div className="flex items-center justify-center mb-2">
                <Percent className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold">Up to 50%</h3>
              <p className="text-blue-100 text-sm sm:text-base">Maximum Savings</p>
            </Card>
            <Card className="p-4 sm:p-6 text-center bg-gradient-to-r from-indigo-500 to-indigo-600 text-white">
              <div className="flex items-center justify-center mb-2">
                <Gift className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold">{offers.length}+</h3>
              <p className="text-indigo-100 text-sm sm:text-base">Active Offers</p>
            </Card>
            <Card className="p-4 sm:p-6 text-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
              <div className="flex items-center justify-center mb-2">
                <Users className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold">1000+</h3>
              <p className="text-blue-100 text-sm sm:text-base">Happy Customers</p>
            </Card>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 sm:px-6 py-2 sm:py-3 rounded-full font-medium transition-all duration-200 text-sm sm:text-base ${
                  selectedCategory === category.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 hover:shadow-md'
                }`}
              >
                <span className="block sm:inline">{category.name}</span>
                <span className="ml-1 sm:ml-2 text-xs sm:text-sm opacity-75">({category.count})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Offers Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {filteredOffers.map((offer) => (
            <Card key={offer.id} className="overflow-hidden group" hover>
              <div className="relative">
                <img
                  src={offer.image}
                  alt={offer.title}
                  className="w-full h-48 sm:h-56 lg:h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                
                {/* Badges */}
                <div className="absolute top-3 sm:top-4 left-3 sm:left-4 flex flex-col gap-2">
                  <Badge variant="error" className="bg-red-500 text-white font-bold text-xs sm:text-sm">
                    {offer.discount}% OFF
                  </Badge>
                  {offer.isPopular && (
                    <Badge variant="warning" className="bg-orange-500 text-white text-xs sm:text-sm">
                      🔥 Popular
                    </Badge>
                  )}
                  {getDaysLeft(offer.validUntil) <= 30 && (
                    <Badge variant="error" className="bg-red-600 text-white animate-pulse text-xs sm:text-sm">
                      ⏰ Limited Time
                    </Badge>
                  )}
                </div>

                {/* Savings Badge */}
                <div className="absolute top-3 sm:top-4 right-3 sm:right-4">
                  <div className="bg-blue-600 text-white px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold">
                    Save Rs.{calculateSavings(offer.originalPrice, offer.discountedPrice)}
                  </div>
                </div>

                {/* Heart Icon */}
                <button className="absolute bottom-3 sm:bottom-4 right-3 sm:right-4 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors duration-200">
                  <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 hover:text-red-500" />
                </button>
              </div>

              <div className="p-4 sm:p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1 truncate">{offer.title}</h3>
                    <p className="text-sm text-gray-600 flex items-center">
                      <Scissors className="w-3 h-3 sm:w-4 sm:h-4 mr-1 flex-shrink-0 text-blue-600" />
                      <span className="truncate">by {offer.artisan}</span>
                    </p>
                  </div>
                  <div className="flex items-center space-x-1 ml-2 flex-shrink-0">
                    <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400 fill-current" />
                    <span className="text-xs sm:text-sm font-medium text-gray-700">{offer.rating}</span>
                    <span className="text-xs text-gray-500 hidden sm:inline">({offer.reviews})</span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-gray-600 mb-4 leading-relaxed text-sm sm:text-base line-clamp-2">{offer.description}</p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 sm:gap-2 mb-4">
                  {offer.tags.slice(0, 3).map((tag, index) => (
                    <Badge key={index} variant="primary" size="sm" className="text-xs bg-blue-100 text-blue-700">
                      {tag}
                    </Badge>
                  ))}
                  {offer.tags.length > 3 && (
                    <Badge variant="primary" size="sm" className="text-xs bg-blue-100 text-blue-700">
                      +{offer.tags.length - 3}
                    </Badge>
                  )}
                </div>

                {/* Items Included */}
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center text-sm sm:text-base">
                    <Package className="w-3 h-3 sm:w-4 sm:h-4 mr-1 text-blue-600" />
                    What's Included:
                  </h4>
                  <div className="space-y-1">
                    {offer.items.slice(0, 2).map((item, index) => (
                      <div key={index} className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-gray-600 truncate">• {item.name} x{item.quantity}</span>
                        <span className="text-gray-500 ml-2 flex-shrink-0">Rs.{item.price}</span>
                      </div>
                    ))}
                    {offer.items.length > 2 && (
                      <p className="text-xs sm:text-sm text-blue-600 font-medium">
                        +{offer.items.length - 2} more items...
                      </p>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4 text-xs sm:text-sm text-gray-500 mb-4">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                    <span className="truncate">{offer.craftingTime}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <ShoppingBag className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                    <span className="truncate">{offer.material}</span>
                  </div>
                  <div className="flex items-center space-x-1 col-span-2 sm:col-span-1">
                    <Calendar className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                    <span className="truncate">{getDaysLeft(offer.validUntil)} days left</span>
                  </div>
                </div>

                {/* Pricing */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xl sm:text-2xl font-bold text-gray-900">Rs.{offer.discountedPrice}</span>
                      <span className="text-base sm:text-lg text-gray-500 line-through">Rs.{offer.originalPrice}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-blue-600 font-medium">
                      You save Rs.{calculateSavings(offer.originalPrice, offer.discountedPrice)}!
                    </p>
                  </div>
                </div>

                {/* Action Button */}
                <Button 
                  className="w-full flex items-center justify-center space-x-2 py-2 sm:py-3 text-sm sm:text-base font-semibold"
                  onClick={() => handleAddComboToCart(offer)}
                >
                  <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Add Bundle to Cart</span>
                </Button>

                {/* Valid Until */}
                <div className="mt-3 text-center">
                  <p className="text-xs text-gray-500">
                    Valid until {new Date(offer.validUntil).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Call to Action */}
        <div className="mt-12 sm:mt-16 text-center">
          <Card className="p-8 sm:p-12 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
                Don't Miss Out! 🎯
              </h2>
              <p className="text-lg sm:text-xl text-gray-600 mb-6">
                These amazing offers won't last forever. Order now and save big on authentic handcrafted hats!
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg" onClick={() => navigate('/products')}>
                  <Tag className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                  Browse All Products
                </Button>
                <Button variant="outline" size="lg" className="px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg" onClick={() => navigate('/stories')}>
                  <Gift className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                  View Stories
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Offers;
