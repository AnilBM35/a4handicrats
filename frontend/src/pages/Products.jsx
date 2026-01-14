import React, { useState, useEffect } from 'react';
import { Search, Filter, Star, Plus, Heart, Clock, Users, ChevronDown, ChevronUp, Eye } from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { apiService } from '../api/apiService'; 
import imagePathService from '../services/imageLocation/imagePath'; 
import { toast } from 'react-toastify';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';

// Description component with read more functionality
const DescriptionWithReadMore = ({ description }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const [textRef, setTextRef] = useState(null);

  useEffect(() => {
    if (textRef) {
      // Create a temporary element to measure the full text height
      const tempElement = document.createElement('p');
      tempElement.style.cssText = `
        position: absolute;
        visibility: hidden;
        white-space: pre-wrap;
        word-wrap: break-word;
        font-size: ${window.getComputedStyle(textRef).fontSize};
        line-height: ${window.getComputedStyle(textRef).lineHeight};
        font-family: ${window.getComputedStyle(textRef).fontFamily};
        width: ${textRef.offsetWidth}px;
        padding: 0;
        margin: 0;
      `;
      tempElement.textContent = description;
      document.body.appendChild(tempElement);
      
      const fullHeight = tempElement.offsetHeight;
      const lineHeight = parseInt(window.getComputedStyle(textRef).lineHeight);
      const maxHeight = lineHeight * 3; // 3 lines
      
      setIsTruncated(fullHeight > maxHeight);
      document.body.removeChild(tempElement);
    }
  }, [description, textRef]);

  if (!description) return null;

  return (
    <div className="mb-4">
      <p 
        ref={setTextRef}
        className={`text-gray-600 leading-relaxed transition-all duration-300 ${
          !isExpanded && isTruncated ? 'line-clamp-3' : ''
        }`}
      >
        {description}
      </p>
      {isTruncated && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center space-x-1 mt-2 transition-colors duration-200"
        >
          {isExpanded ? (
            <>
              <span>Read less</span>
              <ChevronUp className="w-4 h-4" />
            </>
          ) : (
            <>
              <span>Read more</span>
              <ChevronDown className="w-4 h-4" />
            </>
          )}
        </button>
      )}
    </div>
  );
};

const Menu = () => {
  const [searchParams] = useSearchParams();
  const categoryFromUrl = searchParams.get('category') || 'all';
  
  const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl);
  const [searchTerm, setSearchTerm] = useState('');
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { toggleFavorite, isFavorite } = useFavorites();
  const navigate = useNavigate();

  // Update category when URL parameter changes
  useEffect(() => {
    setSelectedCategory(categoryFromUrl);
  }, [categoryFromUrl]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await apiService.getAllProducts();
        console.log('API Response:', response);
        const items = Array.isArray(response?.data?.data)
          ? response.data.data
          : Array.isArray(response)
          ? response
          : [];
        const itemsWithIds = items.map((item) => {
          if (!item.id) {
            console.warn('Item missing id:', item);
          } else {
            console.log('Fetched product item ID:', item.id);
          }
          return item;
        });
        setMenuItems(itemsWithIds);
        setError(null);
      } catch (err) {
        setError(err.message || 'Failed to fetch products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = [
    { id: 'all', name: 'All Products', count: menuItems.length },
    { id: 'silk', name: 'Silk Products', count: menuItems.filter(item => item.category === 'silk' || item.category === 'main').length },
    { id: 'hemp', name: 'Hemp Products', count: menuItems.filter(item => item.category === 'hemp' || item.category === 'breakfast').length },
    { id: 'cotton', name: 'Cotton Products', count: menuItems.filter(item => item.category === 'cotton' || item.category === 'dessert').length },
    { id: 'mixed', name: 'Mixed Materials', count: menuItems.filter(item => item.category === 'mixed' || item.category === 'beverages').length },
  ];

  const filteredItems = menuItems.filter(item => {
    let matchesCategory = selectedCategory === 'all';
    if (!matchesCategory) {
      // Map old categories to new material-based categories
      const categoryMap = {
        'silk': ['silk', 'main'],
        'hemp': ['hemp', 'breakfast'],
        'cotton': ['cotton', 'dessert'],
        'mixed': ['mixed', 'beverages']
      };
      matchesCategory = categoryMap[selectedCategory]?.includes(item.category);
    }
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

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
      await addToCart({ ...item, id: item.id }, 1);
    } catch (err) {
      // Error already handled in CartContext with toast
      console.error('Error adding to cart:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <p className="text-lg text-gray-600">Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <Card className="p-6 text-center">
          <p className="text-red-600 mb-4">Error: {error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-2">Our Collection</h1>
              <p className="text-xl text-gray-600">Discover premium handicraft products with quality guarantee</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="primary">
                🎨 {menuItems.length} Quality Products Available
              </Badge>
            </div>
          </div>
        </div>

        <div className="mb-8 space-y-6">
          <Card className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
                <input
                  type="text"
                  placeholder="Search for handicraft products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 text-lg border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button className="flex items-center space-x-2 px-6 py-4 border border-gray-200 rounded-2xl hover:bg-gray-50 transition-colors duration-200">
                <Filter className="w-5 h-5 text-gray-600" />
                <span className="text-gray-700 font-medium">Advanced Filters</span>
              </button>
            </div>
          </Card>

          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-6 py-3 rounded-full font-medium transition-all duration-200 ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 hover:shadow-md'
                }`}
              >
                {category.name}
                <span className="ml-2 text-sm opacity-75">({category.count})</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map((item) => (
            <Card key={item.id} className="overflow-hidden group h-full flex flex-col" hover>
              <div 
                className="relative cursor-pointer"
                onClick={() => handleProductClick(item)}
              >
                <img
                  src={imagePathService.getImageUrl(item.imagePath || item.image)}
                  alt={item.name}
                  className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  {item.isPopular && (
                    <Badge variant="success">
                      🔥 Popular
                    </Badge>
                  )}
                  {item.discountPercentage > 0 && (
                    <Badge variant="error" className="bg-red-500 text-white">
                      {item.discountPercentage}% OFF
                    </Badge>
                  )}
                </div>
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
              
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{item.name}</h3>
                    <p className="text-sm text-gray-600">by {item.user?.username || 'Unknown Chef'}</p>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-medium text-gray-700">{item.rating || 0}</span>
                  </div>
                </div>
                
                <DescriptionWithReadMore description={item.description} />
                
                <div className="flex flex-wrap gap-2 mb-4 mt-auto">
                  {item.tags.map((tag, index) => (
                    <Badge key={index} variant="primary" size="sm">
                      {tag}
                    </Badge>
                  ))}
                </div>
                
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{item.preparationTime || 'N/A'}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Users className="w-4 h-4" />
                    <span>{item.serves || 'N/A'}</span>
                  </div>
                </div>
                
                <div className="space-y-3 mt-auto">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xl font-bold text-gray-900">NRs.{item.price.toFixed(2)}</span>
                      {item.originalPrice && (
                        <span className="text-base text-gray-500 line-through">NRs.{item.originalPrice.toFixed(2)}</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">{item.reviews || 0} reviews</p>
                  </div>
                  <Button
                    onClick={() => navigate(`/product/${item.id}`)}
                    className="w-full flex items-center justify-center space-x-2 py-3"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View Details</span>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <Card className="p-12 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No items found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Menu;