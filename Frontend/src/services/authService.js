import api from './api';

export const authService = {
  // Request OTP for registration
  requestOtp: async (email) => {
    const response = await api.post('/auth/register/request-otp', { email });
    return response.data;
  },

  // Verify OTP
  verifyOtp: async (email, otp) => {
    const response = await api.post('/auth/register/verify-otp', { email, otp });
    return response.data;
  },

  // Set password after OTP verification
  setPassword: async (email, password, confirmPassword) => {
    const response = await api.post('/auth/register/set-password', { email, password, confirmPassword });
    return response.data;
  },

  // Login
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.accessToken) {
      localStorage.setItem('token', response.data.accessToken);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Get current user
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  // Check if user is admin
  isAdmin: () => {
    const user = authService.getCurrentUser();
    return user?.roles?.includes('ROLE_ADMIN');
  },
};

