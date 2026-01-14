import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import { apiService } from '../../api/apiService';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const OTPVerification = () => {
  const [formData, setFormData] = useState({
    email: '',
    otpCode: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  // Fetch only email from localStorage on component mount
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('tempUser') || '{}');
    if (storedUser.email) {
      setFormData((prev) => ({
        ...prev,
        email: storedUser.email,
      }));
    } else {
      setError('No email found. Please sign up again.');
    }
  }, []);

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
      const response = await apiService.verifyOtp({
        email: formData.email,
        otpCode: formData.otpCode,
      });

      // Check if response indicates an error
      if (response.status === 'error') {
        throw new Error(response.message || 'OTP verification failed.');
      }

      // Handle successful response with nested data
      if (!response.data || !response.data.user || !response.data.token) {
        throw new Error('Invalid response format from server.');
      }

      const { user, token } = response.data;
      const userData = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        phone: user.phone || user.phoneNumber,
        address: user.location || user.address || '',
      };

      // Remove temporary user data
      localStorage.removeItem('tempUser');
      
      // Use the login function from AuthContext which handles validation and storage
      login(userData, token);

      // Redirect based on role
      if (user.role === 'CHEF') {
        navigate('/admin-dashboard');
      } else if (user.role === 'DELIVERY') {
        navigate('/delivery-dashboard');
      } else {
        navigate('/products');
      }
    } catch (err) {
      const errorMsg = err.message || 'OTP verification failed. Please try again.';
      setError(errorMsg);
      toast.error(errorMsg, {
        position: 'top-right',
        autoClose: 3000,
      });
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Verify OTP</h2>
          <p className="text-gray-600">Enter the OTP sent to your email</p>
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
                  label="OTP Code"
                  name="otpCode"
                  type="text"
                  value={formData.otpCode}
                  onChange={handleChange}
                  placeholder="Enter the OTP code"
                  required
                  className="pl-12"
                />
                <CheckCircle className="absolute left-4 top-9 w-5 h-5 text-gray-400" />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full py-4 text-lg font-semibold shadow-lg hover:shadow-xl"
              disabled={isLoading}
            >
              {isLoading ? 'Verifying...' : 'Verify OTP'}
            </Button>

            <div className="text-center">
              <p className="text-gray-600">
                Back to{' '}
                <Link
                  to="/signup"
                  className="text-blue-600 hover:text-blue-700 font-medium"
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

export default OTPVerification;