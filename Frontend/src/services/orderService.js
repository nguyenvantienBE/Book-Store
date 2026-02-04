import api from './api';

export const orderService = {
  // Create new order
  createOrder: async (orderData) => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },

  // Get order by code
  getOrderByCode: async (orderCode) => {
    const response = await api.get(`/orders/${orderCode}`);
    return response.data;
  },

  // Get my orders
  getMyOrders: async (page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc') => {
    const response = await api.get('/orders/my-orders', {
      params: { page, size, sortBy, sortDir },
    });
    return response.data;
  },

  // Get all orders (Admin only)
  getAllOrders: async (page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc') => {
    const response = await api.get('/orders', {
      params: { page, size, sortBy, sortDir },
    });
    return response.data;
  },

  // Update order status (Admin only)
  updateOrderStatus: async (orderCode, status) => {
    const response = await api.put(`/orders/${orderCode}/status`, null, {
      params: { status },
    });
    return response.data;
  },
};
