import api from './api';

export const paymentService = {
  // Create VNPay payment
  createVNPayPayment: async (orderCode, amount) => {
    const response = await api.post('/payment/vnpay/create', null, {
      params: { orderCode, amount },
    });
    return response.data;
  },
};
