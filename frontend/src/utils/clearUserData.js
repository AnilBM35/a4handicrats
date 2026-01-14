/**
 * Utility to clear corrupted user data from localStorage
 * Run this in the browser console if you're experiencing login/cart issues
 */

export const clearUserData = () => {
  try {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('tempUser');
    console.log('✅ User data cleared successfully. Please refresh and login again.');
    window.location.reload();
  } catch (error) {
    console.error('❌ Error clearing user data:', error);
  }
};

// Make it available globally for console access
if (typeof window !== 'undefined') {
  window.clearUserData = clearUserData;
}

export default clearUserData;
