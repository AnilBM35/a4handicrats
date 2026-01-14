import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import { apiService } from '../../api/apiService';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  // Check localStorage for existing user on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    if (storedUser && storedToken) {
      try {
        const user = JSON.parse(storedUser);
        if (user.role === 'CHEF' || user.role === 'USER' || user.role === 'DELIVERY') {
          login(user, storedToken); // Update AuthContext
          if (user.role === 'CHEF') {
            navigate('/admin-dashboard');
          } else if (user.role === 'DELIVERY') {
            navigate('/delivery-dashboard');
          } else {
            navigate('/products');
          }
        }
      } catch (err) {
        console.error('Invalid user data in localStorage:', err);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
  }, [navigate, login]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      console.log('Attempting login with:', formData);
      const response = await apiService.login({
        email: formData.email,
        password: formData.password,
      });
      const { user, token } = response.data;
      const userData = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.location,
      };
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      login(userData, token); // Use AuthContext login
      
      // Check if there's a redirect URL saved
      const redirectUrl = localStorage.getItem('redirectAfterLogin');
      
      // ALWAYS redirect based on role, ignore saved URL if it doesn't match role
      if (userData.role === 'CHEF') {
        localStorage.removeItem('redirectAfterLogin');
        navigate('/admin-dashboard', { replace: true });
      } else if (userData.role === 'DELIVERY') {
        localStorage.removeItem('redirectAfterLogin');
        navigate('/delivery-dashboard', { replace: true });
      } else if (userData.role === 'USER') {
        // Only regular users can use saved redirect URL
        if (redirectUrl && !redirectUrl.includes('admin') && !redirectUrl.includes('delivery')) {
          localStorage.removeItem('redirectAfterLogin');
          navigate(redirectUrl, { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      console.error('Login error:', err);
      const errorMsg = err.message || 'Login failed. Please check your network or credentials.';
      setError(errorMsg);
      toast.error(errorMsg, {
        position: 'top-right',
        autoClose: 3000,
      });
      if (err.message.includes('Failed to fetch')) {
        console.warn('Backend server may not be running. Please check if backend is running on port 8080.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mb-8">
            <div className="w-28 h-28 bg-gradient-to-br from-blue-100 to-indigo-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg overflow-hidden p-4">
              <img 
                src="/logo.png" 
                alt="A4 Handicraft Logo" 
                className="w-full h-full object-contain"
                onError={(e) => {
                  // Fallback if logo not found - show "A4" text
                  e.target.style.display = 'none';
                  const fallback = document.createElement('div');
                  fallback.className = 'w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center';
                  fallback.innerHTML = '<span class="text-white font-bold text-xl">A4</span>';
                  e.target.parentElement.appendChild(fallback);
                }}
              />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Sign In</h2>
          <p className="text-gray-600">Access your account to shop premium handicraft products</p>
        </div>

        <Card className="p-8">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
              {error}
            </div>
          )}
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div className="relative">
                <Input
                  label="Email address"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  className="pl-12"
                />
                <Mail className="absolute left-4 top-9 w-5 h-5 text-gray-400" />
              </div>
              <div className="relative">
                <Input
                  label="Password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  className="pl-12"
                />
                <Lock className="absolute left-4 top-9 w-5 h-5 text-gray-400" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-9 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="text-sm text-right">
              <Link
                to="/forgot-password"
                className="text-blue-600 hover:text-blue-700 transition-colors duration-200"
              >
                Forgot your password?
              </Link>
            </div>

            <Button
              type="submit"
              className="w-full py-4 text-lg font-semibold shadow-lg hover:shadow-xl"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>

            <div className="text-center">
              <p className="text-gray-600">
                Don't have an account?{' '}
                <Link
                  to="/signup"
                  className="text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200"
                >
                  Sign up
                </Link>
              </p>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Login;