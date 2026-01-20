import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, MapPin, Phone, ShoppingBag, Image, Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import { apiService } from '../../api/apiService';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const Signup = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    location: '',
    phoneNumber: '',
    role: 'USER',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [deliveryImage, setDeliveryImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setDeliveryImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const getCurrentLocation = async () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setLocationLoading(true);
    setError(null);

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        });
      });

      const { latitude, longitude } = position.coords;

      // Simplified location - just use coordinates instead of reverse geocoding
      // This avoids CORS issues with OpenStreetMap API
      const locationName = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      setFormData((prev) => ({
        ...prev,
        location: locationName,
      }));

      // Optional: Show success message
      console.log('Location retrieved:', locationName);
    } catch (err) {
      let errorMsg = 'Unable to retrieve location. Please enter manually.';
      if (err.code === err.PERMISSION_DENIED) {
        errorMsg = 'Location permission denied. Please enter your location manually.';
      } else if (err.code === err.TIMEOUT) {
        errorMsg = 'Location request timed out. Please enter your location manually.';
      }
      setError(errorMsg);
      toast.warning(errorMsg, {
        position: 'top-right',
        autoClose: 3000,
      });
      console.error('Location error:', err);
    } finally {
      setLocationLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      toast.error('Passwords do not match', {
        position: 'top-right',
        autoClose: 3000,
      });
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const isDelivery = formData.role === 'DELIVERY';

      if (isDelivery && !deliveryImage) {
        setError('Please upload your identification image');
        toast.error('Identification image is required for delivery personnel', {
          position: 'top-right',
          autoClose: 3000,
        });
        setIsLoading(false);
        return;
      }

      let submissionData;
      if (isDelivery) {
        submissionData = new FormData();
        const userData = {
          email: formData.email,
          password: formData.password,
          username: formData.username,
          location: formData.location,
          phoneNumber: formData.phoneNumber,
          role: formData.role,
        };
        submissionData.append('user', JSON.stringify(userData));
        submissionData.append('deliveryImage', deliveryImage);
      } else {
        submissionData = {
          email: formData.email,
          password: formData.password,
          username: formData.username,
          location: formData.location,
          phoneNumber: formData.phoneNumber,
          role: formData.role,
        };
      }

      const response = await apiService.register(submissionData);

      if (isDelivery) {
        toast.success('Registration submitted! Please wait for admin approval. You will be notified via email.', {
          position: 'top-right',
          autoClose: 5000,
        });
        navigate('/');
      } else {
        // Store user data temporarily for OTP verification
        const tempUser = {
          username: formData.username,
          email: formData.email,
          role: formData.role,
        };
        localStorage.setItem('tempUser', JSON.stringify(tempUser));
        toast.success('Registration successful! Please check your email for OTP.', {
          position: 'top-right',
          autoClose: 3000,
        });
        navigate('/otp');
      }
    } catch (err) {
      const errorMsg = err.message || 'Registration failed. Please try again.';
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h2>
          <p className="text-gray-600">Join us and start shopping premium handicraft products</p>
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
                  label="Username"
                  name="username"
                  type="text"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Enter your username"
                  required
                  className="pl-12"
                />
                <User className="absolute left-4 top-9 w-5 h-5 text-gray-400" />
              </div>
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
                  placeholder="Create a password"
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
              <div className="relative">
                <Input
                  label="Confirm Password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  required
                  className="pl-12"
                />
                <Lock className="absolute left-4 top-9 w-5 h-5 text-gray-400" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-9 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <div className="relative">
                <Input
                  label="Location"
                  name="location"
                  type="text"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Enter your location or use current location"
                  required
                  className="pl-12"
                />
                <MapPin className="absolute left-4 top-9 w-5 h-5 text-gray-400" />
                <button
                  type="button"
                  onClick={getCurrentLocation}
                  disabled={locationLoading}
                  className="absolute right-4 top-9 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  {locationLoading ? (
                    <span className="text-sm">Fetching...</span>
                  ) : (
                    <MapPin className="w-5 h-5" />
                  )}
                </button>
              </div>
              <div className="relative">
                <Input
                  label="Phone Number"
                  name="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  required
                  className="pl-12"
                />
                <Phone className="absolute left-4 top-9 w-5 h-5 text-gray-400" />
              </div>
              <div className="relative">
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                  Role
                </label>
                <div className="relative">
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="block w-full pl-12 pr-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    required
                  >
                    <option value="USER">User (Customer)</option>
                    <option value="DELIVERY">Delivery Personnel</option>
                  </select>
                  <ShoppingBag className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
              </div>

              {formData.role === 'DELIVERY' && (
                <div className="space-y-4 pt-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Upload Your Identification
                  </label>
                  <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-500 transition-colors duration-200 bg-gray-50">
                    {imagePreview ? (
                      <div className="relative w-full aspect-video">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-full object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setDeliveryImage(null);
                            setImagePreview(null);
                          }}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 shadow-md"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer flex flex-col items-center">
                        <Image className="w-12 h-12 text-gray-400 mb-2" />
                        <span className="text-sm text-gray-600">Click to upload image</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                          required={formData.role === 'DELIVERY'}
                        />
                      </label>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    This image will be used for admin verification and your profile.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center">
              <input
                id="terms"
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                required
              />
              <label htmlFor="terms" className="ml-2 block text-sm text-gray-700">
                I agree to the{' '}
                <Link to="/" className="text-blue-600 hover:text-blue-700 transition-colors duration-200">
                  Terms and Conditions
                </Link>
              </label>
            </div>

            <Button
              type="submit"
              className="w-full py-4 text-lg font-semibold shadow-lg hover:shadow-xl"
              disabled={isLoading || locationLoading}
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </Button>

            <div className="text-center">
              <p className="text-gray-600">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Signup;