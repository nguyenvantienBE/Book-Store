import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { CheckCircle, Package, Loader2 } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderCode = searchParams.get('orderCode');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderCode) {
        navigate('/');
        return;
      }

      try {
        const response = await orderService.getOrderByCode(orderCode);
        setOrder(response.data);
      } catch (error) {
        console.error('Error fetching order:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderCode, navigate]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-128px)] bg-gradient-to-br from-green-50 to-primary-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl p-8 text-center animate-fade-in">
        <div className="mb-6">
          <CheckCircle className="h-24 w-24 text-green-500 mx-auto animate-bounce" />
        </div>

        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Thanh toán thành công!</h1>
        <p className="text-lg text-gray-600 mb-8">
          Cảm ơn bạn đã mua hàng. Đơn hàng của bạn đã được xác nhận và đang được xử lý.
        </p>

        {order && (
          <div className="bg-gray-50 rounded-2xl p-6 mb-8 text-left">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <Package className="h-6 w-6 text-primary-600" />
              <span>Thông tin đơn hàng</span>
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-700">Mã đơn hàng:</span>
                <span className="font-semibold text-gray-900">{order.orderCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Tổng tiền:</span>
                <span className="font-semibold text-primary-600">{formatPrice(order.totalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Trạng thái:</span>
                <span className="font-semibold text-green-600">
                  {order.status === 'PAID' ? 'Đã thanh toán' : 'Đang chờ xử lý'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Địa chỉ giao hàng:</span>
                <span className="font-medium text-gray-900 text-right max-w-xs">{order.shippingAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Số điện thoại:</span>
                <span className="font-medium text-gray-900">{order.phoneNumber}</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => navigate('/')} className="btn-primary px-8 py-3 text-lg">
            Tiếp tục mua sắm
          </button>
          <button onClick={() => navigate('/orders')} className="btn-secondary px-8 py-3 text-lg flex items-center space-x-2">
            <Package className="h-5 w-5" />
            <span>Xem đơn hàng</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
