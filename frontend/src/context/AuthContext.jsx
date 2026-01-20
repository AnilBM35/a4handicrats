import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const AuthContext = createContext(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize user and token from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    if (storedUser && storedToken) {
      try {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.role === 'USER' || parsedUser.role === 'CHEF' || parsedUser.role === 'DELIVERY' || parsedUser.role === 'ADMIN') {
          setUser(parsedUser);
          setToken(storedToken);
        } else {
          localStorage.removeItem('user');
          localStorage.removeItem('token');
        }
      } catch (err) {
        console.error('Invalid user data in localStorage:', err);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const login = (userData, authToken) => {
    // Validate that user ID is a valid number
    const userId = userData.id;
    if (!userId || isNaN(Number(userId))) {
      console.error('Invalid user ID:', userId);
      throw new Error('Invalid user data received from server');
    }

    const validUser = {
      id: Number(userId), // Ensure it's stored as a number
      username: userData.username,
      email: userData.email,
      role: userData.role,
      phone: userData.phone,
      address: userData.location || userData.address || '',
      profilePicture: userData.profilePicture || userData.imagePath || null,
    };
    setUser(validUser);
    setToken(authToken);
    localStorage.setItem('user', JSON.stringify(validUser));
    localStorage.setItem('token', authToken);
    // Show success message for successful login
    toast.success(`Welcome back, ${validUser.username || 'User'}!`, {
      position: 'top-right',
      autoClose: 2000,
    });
  };

  const logout = () => {
    const userName = user?.username || 'User';
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('tempUser');
    toast.info(`Goodbye, ${userName}! You've been logged out.`, {
      position: 'top-right',
      autoClose: 2000,
    });
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    setUser, // Expose setUser directly for OTPVerification
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export { AuthContext };