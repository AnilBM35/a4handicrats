import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Star, Plus, Minus, Heart, ShoppingCart, ArrowLeft, Truck, Shield, RefreshCw, Package, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { apiService } from '../api/apiService';
import imagePathService from '../services/imageLocation/imagePath';
import { toast } from 'react-toastify';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';
import CommentSection from '../components/comments/CommentSection';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { toggleFavorite, isFavorite } = useFavorites();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Auto-rotate images every 3 seconds
  useEffect(() => {
    if (!product || product.images.length <= 1) return;
    
    const interval = setInterval(() => {
      setSelectedImage((prev) => (prev + 1) % product.images.length);
    }, 3000); // Change image every 3 seconds
    
    return () => clearInterval(interval);
  }, [product]);

  // Reset quantity to 1 when size changes
  useEffect(() => {
    if (selectedSize) {
      setQuantity(1);
    }
  }, [selectedSize]);

  useEffect(() => {
    // Reset states when ID changes
    setSelectedImage(0);
    setSelectedSize('');
    setQuantity(1);
    setCarouselIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await apiService.getProductById(id);
        const productData = response?.data || response;
        
        // Process images
        const images = productData.imagePaths 
          ? productData.imagePaths.map(path => imagePathService.getImageUrl(path))
          : [imagePathService.getImageUrl(productData.imagePath || productData.image)];
        
        // Process sizes
        const sizes = productData.sizes ? 
          (typeof productData.sizes === 'string' ? JSON.parse(productData.sizes) : productData.sizes)
          : {
            S: { available: false, stock: 0 },
            M: { available: false, stock: 0 },
            L: { available: false, stock: 0 }
          };
        
        setProduct({
          ...productData,
          images,
          sizes,
          tags: productData.tags || []
        });
        
        // Auto-select first available size
        const availableSizes = Object.entries(sizes)
          .filter(([_, sizeData]) => sizeData.available && sizeData.stock > 0)
          .map(([size]) => size);
        
        if (availableSizes.length > 0) {
          setSelectedSize(availableSizes[0]);
        }
        
        // Fetch related products
        fetchRelatedProducts(productData.category);
        
      } catch (err) {
        console.error('Error fetching product:', err);
        setError(err.message || 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    
    const fetchRelatedProducts = async (category) => {
      try {
        const response = await apiService.getAllProducts();
        const items = Array.isArray(response?.data?.data)
          ? response.data.data
          : Array.isArray(response)
          ? response
          : [];
        
        // Filter by same category, exclude current product
        const related = items
          .filter(item => item.category === category && item.id !== parseInt(id))
          .map(item => ({
            ...item,
            image: imagePathService.getImageUrl(item.imagePath)
          }));
        
        setRelatedProducts(related);
        setCarouselIndex(0); // Reset carousel to start
      } catch (err) {
        console.error('Error fetching related products:', err);
      }
    };
    
    fetchProduct();
  }, [id]);

  const handleQuantityChange = (change) => {
    const newQuantity = quantity + change;
    const maxStock = selectedSize && product?.sizes?.[selectedSize]?.stock 
      ? product.sizes[selectedSize].stock 
      : 10;
    
    if (newQuantity >= 1 && newQuantity <= maxStock) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart', { autoClose: 3000 });
      localStorage.setItem('redirectAfterLogin', window.location.pathname);
      setTimeout(() => navigate('/login'), 1500);
      return;
    }
    
    if (!selectedSize) {
      toast.error('Please select a size', { autoClose: 3000 });
      return;
    }
    
    try {
      await addToCart({ ...product, selectedSize, quantity });
    } catch (err) {
      console.error('Error adding to cart:', err);
    }
  };

  // Carousel navigation
  const itemsPerPage = 4;
  const maxIndex = Math.max(0, relatedProducts.length - itemsPerPage);
  
  const handlePrevious = () => {
    setCarouselIndex(prev => Math.max(0, prev - 1));
  };
  
  const handleNext = () => {
    setCarouselIndex(prev => Math.min(maxIndex, prev + 1));
  };
  
  const visibleProducts = relatedProducts.slice(carouselIndex, carouselIndex + itemsPerPage);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Product Not Found</h3>
          <p className="text-gray-600 mb-6">{error || 'The product you are looking for does not exist.'}</p>
          <Button onClick={() => navigate('/products')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Button>
        </Card>
      </div>
    );
  }

  const availableSizes = Object.entries(product.sizes || {})
    .filter(([_, sizeData]) => sizeData.available && sizeData.stock > 0)
    .map(([size]) => size);

  const discountedPrice = product.discountPercentage > 0
    ? product.originalPrice * (1 - product.discountPercentage / 100)
    : product.price || product.originalPrice;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Button */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            <span className="font-medium">Back</span>
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12">
          {/* Left: Images */}
          <div className="space-y-4">
            {/* Main Image with Slider Animation */}
            <div className="relative bg-white rounded-2xl overflow-hidden shadow-lg aspect-square">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover transition-all duration-500 ease-in-out"
                key={selectedImage}
              />
              {product.discountPercentage > 0 && (
                <Badge variant="error" className="absolute top-6 left-6 bg-red-500 text-white text-base px-4 py-2">
                  {product.discountPercentage}% OFF
                </Badge>
              )}
              <button 
                onClick={() => product && toggleFavorite(product)}
                className="absolute top-6 right-6 w-12 h-12 bg-white rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors shadow-md"
              >
                <Heart 
                  className={`w-6 h-6 transition-colors ${
                    product && isFavorite(product.id) 
                      ? 'text-red-500 fill-red-500' 
                      : 'text-gray-600 hover:text-red-500'
                  }`} 
                />
              </button>
            </div>

            {/* Thumbnail Images */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-3 gap-4">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative bg-white rounded-xl overflow-hidden aspect-square border-4 transition-all shadow-md hover:shadow-lg ${
                      selectedImage === idx
                        ? 'border-blue-600 ring-4 ring-blue-200'
                        : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Details */}
          <div className="flex flex-col space-y-6">
            {/* Breadcrumb */}
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Link to="/products" className="hover:text-blue-600">Products</Link>
              <span>/</span>
              <span className="text-gray-900 capitalize">{product.category || 'Handicraft'}</span>
            </div>

            {/* Product Name */}
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-3">{product.name}</h1>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.floor(product.rating || 4.8)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-lg font-semibold text-gray-700">{product.rating || 4.8}</span>
                </div>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">{product.reviews || 0} reviews</span>
              </div>
            </div>

            {/* Price */}
            <div className="border-t border-b border-gray-200 py-6">
              <div className="flex items-baseline space-x-4">
                <span className="text-5xl font-bold text-gray-900">Rs. {discountedPrice.toFixed(2)}</span>
                {product.discountPercentage > 0 && (
                  <span className="text-2xl text-gray-400 line-through">Rs. {product.originalPrice.toFixed(2)}</span>
                )}
              </div>
              {product.discountPercentage > 0 && (
                <p className="text-lg text-green-600 font-semibold mt-2">
                  You save Rs. {(product.originalPrice - discountedPrice).toFixed(2)}!
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-600 leading-relaxed">{product.description}</p>
            </div>

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag, idx) => (
                  <Badge key={idx} variant="primary" size="md">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Size Selection */}
            <div>
              <label className="block text-lg font-bold text-gray-900 mb-3">
                Select Size <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-3 gap-4">
                {['S', 'M', 'L'].map(size => {
                  const isAvailable = availableSizes.includes(size);
                  const stock = product.sizes?.[size]?.stock || 0;
                  
                  return (
                    <button
                      key={size}
                      onClick={() => isAvailable && setSelectedSize(size)}
                      disabled={!isAvailable}
                      className={`py-4 px-6 rounded-xl font-bold text-lg transition-all border-2 ${
                        selectedSize === size
                          ? 'bg-blue-600 text-white border-blue-600 shadow-lg'
                          : isAvailable
                          ? 'bg-white text-gray-700 border-gray-300 hover:border-blue-600 hover:shadow-md'
                          : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed line-through'
                      }`}
                    >
                      <div>{size}</div>
                      {isAvailable && stock < 10 && (
                        <div className="text-xs mt-1 opacity-75">Only {stock} left</div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Selection */}
            <div>
              <label className="block text-lg font-bold text-gray-900 mb-3">
                Quantity
                {selectedSize && product.sizes?.[selectedSize]?.stock && (
                  <span className="text-sm font-normal text-gray-500 ml-2">
                    (Max: {product.sizes[selectedSize].stock})
                  </span>
                )}
              </label>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="w-12 h-12 flex items-center justify-center bg-white border-2 border-gray-300 hover:border-blue-600 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Minus className="w-5 h-5 text-gray-700" />
                </button>
                <span className="text-3xl font-bold text-gray-900 min-w-[4rem] text-center">{quantity}</span>
                <button
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= (selectedSize && product.sizes?.[selectedSize]?.stock ? product.sizes[selectedSize].stock : 10)}
                  className="w-12 h-12 flex items-center justify-center bg-white border-2 border-gray-300 hover:border-blue-600 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus className="w-5 h-5 text-gray-700" />
                </button>
              </div>
            </div>

            {/* Stock Status */}
            {selectedSize && product.sizes?.[selectedSize] && (
              <div className="flex items-center space-x-3 text-base">
                {product.sizes[selectedSize].stock > 0 ? (
                  <>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-green-700 font-semibold">
                      In Stock ({product.sizes[selectedSize].stock} available)
                    </span>
                  </>
                ) : (
                  <>
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-red-700 font-semibold">Out of Stock</span>
                  </>
                )}
              </div>
            )}

            {/* Add to Cart Button */}
            <div className="pt-6 space-y-4">
              <Button
                onClick={handleAddToCart}
                disabled={!selectedSize || (product.sizes?.[selectedSize]?.stock || 0) === 0}
                className="w-full flex items-center justify-center space-x-3 py-5 text-xl font-bold"
              >
                <ShoppingCart className="w-6 h-6" />
                <span>Add to Cart</span>
              </Button>
              {!selectedSize && (
                <p className="text-sm text-red-600 text-center">Please select a size to continue</p>
              )}
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-200">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Truck className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-sm font-medium text-gray-700">Free Delivery</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Shield className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-sm font-medium text-gray-700">Secure Payment</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <RefreshCw className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-sm font-medium text-gray-700">Easy Returns</p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Carousel */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900">You May Also Like</h2>
              
              {/* Navigation Arrows */}
              {relatedProducts.length > itemsPerPage && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handlePrevious}
                    disabled={carouselIndex === 0}
                    className="w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 hover:border-blue-600 rounded-full transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:border-gray-300"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-700" />
                  </button>
                  <button
                    onClick={handleNext}
                    disabled={carouselIndex >= maxIndex}
                    className="w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 hover:border-blue-600 rounded-full transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:border-gray-300"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-700" />
                  </button>
                </div>
              )}
            </div>

            {/* Carousel Container */}
            <div className="relative overflow-hidden">
              <div 
                className="flex transition-transform duration-500 ease-in-out gap-6"
                style={{ transform: `translateX(-${carouselIndex * (100 / itemsPerPage)}%)` }}
              >
                {relatedProducts.map((item) => (
                  <div
                    key={item.id}
                    className="flex-shrink-0 cursor-pointer"
                    style={{ width: `calc((100% - ${(itemsPerPage - 1) * 1.5}rem) / ${itemsPerPage})` }}
                    onClick={(e) => {
                      e.preventDefault();
                      console.log('Clicking product:', item.id, item.name);
                      navigate(`/product/${item.id}`);
                    }}
                  >
                    <Card className="group hover:shadow-xl transition-shadow duration-300 h-full">
                      <div className="relative overflow-hidden rounded-t-xl">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        {item.discountPercentage > 0 && (
                          <Badge variant="error" className="absolute top-3 left-3 bg-red-500 text-white">
                            {item.discountPercentage}% OFF
                          </Badge>
                        )}
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(item);
                          }}
                          className="absolute top-3 right-3 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors duration-200"
                        >
                          <Heart 
                            className={`w-4 h-4 transition-colors ${
                              isFavorite(item.id) 
                                ? 'text-red-500 fill-red-500' 
                                : 'text-gray-600 hover:text-red-500'
                            }`} 
                          />
                        </button>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-gray-900 mb-2 line-clamp-1">{item.name}</h3>
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-bold text-blue-600">
                            Rs. {(item.price || item.originalPrice).toFixed(2)}
                          </span>
                          <div className="flex items-center space-x-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{item.rating || 4.8}</span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Comment Section */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <CommentSection productId={parseInt(id)} />
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
