import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, User, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import Logo from '../ui/Logo';
import CartIcon from '../cart/CartIcon';
import CartSidebar from '../cart/CartSidebar';
import FavoritesSidebar from '../favorites/FavoritesSidebar';
import imagePathService from '../../services/imageLocation/imagePath';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMenuDropdownOpen, setIsMenuDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { setIsCartOpen } = useCart(); // Use setIsCartOpen from CartContext
  const { favoritesCount } = useFavorites();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleCartClick = () => {
    setIsCartOpen(true); // Open the cart sidebar
  };

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Logo />



            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link
                to="/"
                className="text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200"
              >
                Home
              </Link>
              <div className="relative">
                <button
                  onClick={() => setIsMenuDropdownOpen(!isMenuDropdownOpen)}
                  className="flex items-center space-x-1 text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200"
                >
                  <span>Shop</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {isMenuDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-2">
                    <Link
                      to="/products"
                      className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-primary-600"
                      onClick={() => setIsMenuDropdownOpen(false)}
                    >
                      All Products
                    </Link>
                    <Link
                      to="/categories"
                      className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-primary-600"
                      onClick={() => setIsMenuDropdownOpen(false)}
                    >
                      Categories
                    </Link>
                  </div>
                )}
              </div>
              <Link
                to="/about"
                className="text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200"
              >
                About Us
              </Link>
              <Link
                to="/contact"
                className="text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200"
              >
                Contact
              </Link>
              <Link
                to="/bulk-orders"
                className="text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200"
              >
                Bulk Orders
              </Link>
            </nav>

            {/* User Actions */}
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  <button
                    onClick={() => setIsFavoritesOpen(true)}
                    className="p-2 text-gray-600 hover:text-red-500 transition-colors duration-200 relative"
                    title="Favorites"
                  >
                    <Heart className="w-5 h-5" />
                    {favoritesCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {favoritesCount}
                      </span>
                    )}
                  </button>
                  <CartIcon onClick={handleCartClick} className="relative" />
                  <div className="relative">
                    <button
                      onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                      className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                    >
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center overflow-hidden border border-gray-200">
                        {user?.profilePicture ? (
                          <img
                            src={imagePathService.getImageUrl(user.profilePicture)}
                            alt={user.username}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-blue-700 font-bold text-lg">
                            {user?.username ? user.username.charAt(0).toUpperCase() : <User className="w-4 h-4 text-blue-700" />}
                          </span>
                        )}
                      </div>
                      <span className="text-sm font-medium text-gray-700 hidden lg:block">
                        {user?.username}
                      </span>
                    </button>
                    {isUserDropdownOpen && (
                      <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-100 py-4 px-5 z-50">
                        {/* User Profile Info */}
                        <div className="flex items-center mb-4">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3 overflow-hidden border border-gray-200">
                            {user?.profilePicture ? (
                              <img
                                src={imagePathService.getImageUrl(user.profilePicture)}
                                alt={user.username}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-blue-700 font-bold text-lg">
                                {user?.username ? user.username.charAt(0).toUpperCase() : <User className="w-6 h-6 text-blue-700" />}
                              </span>
                            )}
                          </div>
                          <div>
                            <div className="text-gray-900 font-semibold text-base">{user?.username}</div>
                            <div className="text-blue-700 text-xs font-bold uppercase">{user?.role}</div>
                          </div>
                        </div>
                        <div className="mb-2">
                          <div className="text-gray-700 text-sm font-medium">{user?.email}</div>
                        </div>
                        <hr className="my-3" />
                        <Link
                          to="/my-orders"
                          className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-primary-600 rounded-lg"
                          onClick={() => setIsUserDropdownOpen(false)}
                        >
                          My Orders
                        </Link>
                        <Link
                          to={user?.role === 'CHEF' ? '/admin-dashboard' : user?.role === 'DELIVERY' ? '/delivery-dashboard' : '/dashboard'}
                          className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-primary-600 rounded-lg"
                          onClick={() => setIsUserDropdownOpen(false)}
                        >
                          {user?.role === 'CHEF' ? 'Admin Dashboard' : 'Dashboard'}
                        </Link>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="hidden md:block px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-200"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <CartIcon onClick={handleCartClick} className="relative" />
                  <Link
                    to="/login"
                    className="px-4 py-2 text-primary-600 hover:text-primary-700 font-medium transition-colors duration-200"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors duration-200"
                  >
                    Signup
                  </Link>
                </>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 text-gray-600 hover:text-primary-600 transition-colors duration-200"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-100 bg-white">
              <nav className="space-y-2">
                {isAuthenticated && (
                  <div className="flex items-center px-4 py-4 mb-2 bg-gray-50 border-b border-gray-100">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4 overflow-hidden border border-gray-200">
                      {user?.profilePicture ? (
                        <img
                          src={imagePathService.getImageUrl(user.profilePicture)}
                          alt={user.username}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-blue-700 font-bold text-xl">
                          {user?.username ? user.username.charAt(0).toUpperCase() : <User className="w-6 h-6 text-blue-700" />}
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="text-gray-900 font-bold">{user?.username}</div>
                      <div className="text-gray-500 text-sm">{user?.email}</div>
                      <div className="text-blue-700 text-xs font-bold uppercase mt-1">{user?.role}</div>
                    </div>
                  </div>
                )}
                <Link
                  to="/"
                  className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Home
                </Link>
                <Link
                  to="/products"
                  className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Products
                </Link>
                <Link
                  to="/categories"
                  className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Categories
                </Link>
                <Link
                  to="/about"
                  className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  About Us
                </Link>
                <Link
                  to="/contact"
                  className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Contact
                </Link>
                <Link
                  to="/bulk-orders"
                  className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Bulk Orders
                </Link>
                {isAuthenticated && (
                  <>
                    <Link
                      to="/my-orders"
                      className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      My Orders
                    </Link>
                    <Link
                      to={user?.role === 'CHEF' ? '/admin-dashboard' : user?.role === 'DELIVERY' ? '/delivery-dashboard' : '/dashboard'}
                      className="block px-3 py-2 text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {user?.role === 'CHEF' ? 'Admin Dashboard' : 'Dashboard'}
                    </Link>
                  </>
                )}
                {isAuthenticated && (
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2 text-red-600 hover:text-red-700 font-medium transition-colors duration-200"
                  >
                    Logout
                  </button>
                )}
              </nav>
            </div>
          )}
        </div>
      </header>
      <CartSidebar /> {/* Render CartSidebar here */}
      <FavoritesSidebar
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
      />
    </>
  );
};

export default Header;