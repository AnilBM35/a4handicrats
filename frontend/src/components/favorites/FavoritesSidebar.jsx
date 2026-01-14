import React from 'react';
import { X, Heart, Eye, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useFavorites } from '../../context/FavoritesContext';
import imagePathService from '../../services/imageLocation/imagePath';

const FavoritesSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { favorites, removeFromFavorites } = useFavorites();

  const handleViewProduct = (productId) => {
    onClose();
    navigate(`/product/${productId}`);
  };

  const handleRemove = (productId) => {
    removeFromFavorites(productId);
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div 
        className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 fill-white" />
            <h2 className="text-xl font-bold">My Favorites</h2>
            {favorites.length > 0 && (
              <span className="bg-white text-blue-600 px-2 py-0.5 rounded-full text-sm font-semibold">
                {favorites.length}
              </span>
            )}
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 h-[calc(100vh-80px)]">
          {favorites.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <Heart className="w-20 h-20 mb-4 text-gray-300" />
              <p className="text-lg font-medium">No favorites yet</p>
              <p className="text-sm text-center mt-2">
                Add products to your favorites by clicking the heart icon
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {favorites.map((item) => {
                const imagePath = item.imagePaths?.[0] || item.imagePath || '';
                const imageUrl = imagePath 
                  ? imagePathService.getImageUrl(imagePath)
                  : 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=150';

                return (
                  <div 
                    key={item.id} 
                    className="bg-white border rounded-xl p-3 hover:shadow-md transition-shadow"
                  >
                    <div className="flex gap-3">
                      {/* Product Image */}
                      <div className="w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                        <img
                          src={imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=150';
                          }}
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-800 truncate">
                          {item.name}
                        </h3>
                        <p className="text-sm text-gray-500 line-clamp-2 mt-1">
                          {item.description}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg font-bold text-blue-600">
                              NRs.{item.discount > 0 
                                ? (item.price - (item.price * item.discount / 100)).toFixed(2)
                                : item.price.toFixed(2)
                              }
                            </span>
                            {item.discount > 0 && (
                              <span className="text-xs text-gray-400 line-through">
                                NRs.{item.price.toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={() => handleViewProduct(item.id)}
                            className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                            View
                          </button>
                          <button
                            onClick={() => handleRemove(item.id)}
                            className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default FavoritesSidebar;
