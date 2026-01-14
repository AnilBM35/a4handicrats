import React, { useState } from 'react';
import { X, Star, Plus, Minus, Heart, ShoppingCart } from 'lucide-react';
import Button from './Button';
import Badge from './Badge';

const ProductDetailModal = ({ product, isOpen, onClose, onAddToCart }) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  if (!isOpen || !product) return null;

  // Get all images from product
  const images = product.imagePaths || [product.image];
  
  // Get available sizes
  const availableSizes = product.sizes ? 
    Object.entries(product.sizes)
      .filter(([_, sizeData]) => sizeData.available && sizeData.stock > 0)
      .map(([size]) => size) : [];

  // Auto-select first available size
  React.useEffect(() => {
    if (!selectedSize && availableSizes.length > 0) {
      setSelectedSize(availableSizes[0]);
    }
  }, [availableSizes, selectedSize]);

  const handleQuantityChange = (change) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= 10) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }
    onAddToCart({ ...product, selectedSize, quantity });
    onClose();
  };

  const discountedPrice = product.discountPercentage > 0
    ? product.originalPrice * (1 - product.discountPercentage / 100)
    : product.price || product.originalPrice;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50" onClick={onClose}>
      <div 
        className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 md:p-8">
          {/* Left: Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative bg-gray-100 rounded-2xl overflow-hidden aspect-square">
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {product.discountPercentage > 0 && (
                <Badge variant="error" className="absolute top-4 left-4 bg-red-500 text-white">
                  {product.discountPercentage}% OFF
                </Badge>
              )}
              <button className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors shadow-md">
                <Heart className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {/* Thumbnail Images */}
            {images.length > 1 && (
              <div className="grid grid-cols-3 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative bg-gray-100 rounded-lg overflow-hidden aspect-square border-2 transition-all ${
                      selectedImage === idx
                        ? 'border-blue-600 ring-2 ring-blue-200'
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
            {/* Product Name & Rating */}
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h2>
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-semibold text-gray-700">{product.rating || 4.8}</span>
                </div>
                <span className="text-sm text-gray-500">({product.reviews || 0} reviews)</span>
              </div>
            </div>

            {/* Price */}
            <div>
              <div className="flex items-baseline space-x-3">
                <span className="text-4xl font-bold text-gray-900">Rs. {discountedPrice.toFixed(2)}</span>
                {product.discountPercentage > 0 && (
                  <span className="text-xl text-gray-400 line-through">Rs. {product.originalPrice.toFixed(2)}</span>
                )}
              </div>
              {product.discountPercentage > 0 && (
                <p className="text-sm text-green-600 font-medium mt-1">
                  You save Rs. {(product.originalPrice - discountedPrice).toFixed(2)}!
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <p className="text-gray-600 leading-relaxed">{product.description}</p>
            </div>

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag, idx) => (
                  <Badge key={idx} variant="primary" size="sm">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Size Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Size <span className="text-red-500">*</span>
              </label>
              <div className="flex space-x-3">
                {['S', 'M', 'L'].map(size => {
                  const isAvailable = availableSizes.includes(size);
                  const stock = product.sizes?.[size]?.stock || 0;
                  
                  return (
                    <button
                      key={size}
                      onClick={() => isAvailable && setSelectedSize(size)}
                      disabled={!isAvailable}
                      className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all border-2 ${
                        selectedSize === size
                          ? 'bg-blue-600 text-white border-blue-600'
                          : isAvailable
                          ? 'bg-white text-gray-700 border-gray-300 hover:border-blue-600'
                          : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed line-through'
                      }`}
                    >
                      <div>{size}</div>
                      {isAvailable && stock < 10 && (
                        <div className="text-xs mt-1">{stock} left</div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">Quantity</label>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Minus className="w-5 h-5 text-gray-700" />
                </button>
                <span className="text-2xl font-bold text-gray-900 min-w-[3rem] text-center">{quantity}</span>
                <button
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= 10}
                  className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus className="w-5 h-5 text-gray-700" />
                </button>
              </div>
            </div>

            {/* Stock Status */}
            {selectedSize && product.sizes?.[selectedSize] && (
              <div className="flex items-center space-x-2 text-sm">
                {product.sizes[selectedSize].stock > 0 ? (
                  <>
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-green-700 font-medium">
                      In Stock ({product.sizes[selectedSize].stock} available)
                    </span>
                  </>
                ) : (
                  <>
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-red-700 font-medium">Out of Stock</span>
                  </>
                )}
              </div>
            )}

            {/* Add to Cart Button */}
            <div className="pt-4 border-t border-gray-200">
              <Button
                onClick={handleAddToCart}
                disabled={!selectedSize || (product.sizes?.[selectedSize]?.stock || 0) === 0}
                className="w-full flex items-center justify-center space-x-2 py-4 text-lg font-semibold"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Add to Cart</span>
              </Button>
              {!selectedSize && (
                <p className="text-sm text-red-600 mt-2 text-center">Please select a size</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailModal;
