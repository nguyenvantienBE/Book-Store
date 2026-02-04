import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../services/orderService';
import toast from 'react-hot-toast';
import { Package, Calendar, DollarSign, ChevronRight, ShoppingBag } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const OrderHistory = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await orderService.getMyOrders(currentPage, 10);
      setOrders(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Không thể tải lịch sử đơn hàng!');
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      PENDING: { label: 'Chờ xử lý', color: 'bg-yellow-100 text-yellow-800' },
      PAID: { label: 'Đã thanh toán', color: 'bg-green-100 text-green-800' },
      CANCELLED: { label: 'Đã hủy', color: 'bg-red-100 text-red-800' },
      FAILED: { label: 'Thất bại', color: 'bg-red-100 text-red-800' },
    };
    const config = statusConfig[status] || { label: status, color: 'bg-gray-100 text-gray-800' };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const getPaymentMethodBadge = (method) => {
    const methodConfig = {
      VNPAY: { label: 'VNPay', color: 'bg-blue-100 text-blue-800' },
      COD: { label: 'Thanh toán khi nhận hàng', color: 'bg-purple-100 text-purple-800' },
    };
    const config = methodConfig[method] || { label: method, color: 'bg-gray-100 text-gray-800' };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-[calc(100vh-128px)] flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-primary-50 p-6">
        <ShoppingBag className="h-24 w-24 text-gray-400 mb-6 animate-bounce" />
        <h2 className="text-3xl font-bold text-gray-800 mb-3">Chưa có đơn hàng</h2>
        <p className="text-lg text-gray-600 mb-8 text-center">
          Bạn chưa có đơn hàng nào. Hãy mua sắm ngay!
        </p>
        <button onClick={() => navigate('/')} className="btn-primary px-8 py-3 text-lg">
          Khám phá sách
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-128px)] bg-gradient-to-br from-gray-50 to-primary-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-2">Lịch sử đơn hàng</h1>
          <p className="text-gray-600 text-lg">Xem lại các đơn hàng của bạn</p>
        </div>

        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-200"
            >
              {/* Order Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-200 pb-4 mb-4">
                <div className="mb-4 sm:mb-0">
                  <div className="flex items-center space-x-3 mb-2">
                    <Package className="h-6 w-6 text-primary-600" />
                    <h2 className="text-xl font-bold text-gray-900">{order.orderCode}</h2>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(order.createdAt)}</span>
                  </div>
                </div>
                <div className="flex flex-col space-y-2 items-start sm:items-end">
                  {getStatusBadge(order.status)}
                  {order.payment && getPaymentMethodBadge(order.payment.paymentMethod)}
                </div>
              </div>

              {/* Order Items */}
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Sản phẩm:</h3>
                <div className="space-y-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-4 bg-gray-50 p-3 rounded-lg">
                      <div className="flex-shrink-0 w-16 h-20 bg-primary-100 rounded-lg overflow-hidden">
                        {item.book.imageUrl ? (
                          <img
                            src={item.book.imageUrl}
                            alt={item.book.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="h-8 w-8 text-primary-600 opacity-50" />
                          </div>
                        )}
                      </div>
                      <div className="flex-grow min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{item.book.title}</p>
                        <p className="text-sm text-gray-600">x{item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-primary-600">{formatPrice(item.subtotal)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Footer */}
              <div className="border-t border-gray-200 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="mb-4 sm:mb-0">
                  <p className="text-sm text-gray-600 mb-1">Địa chỉ giao hàng:</p>
                  <p className="font-medium text-gray-900">{order.shippingAddress}</p>
                  <p className="text-sm text-gray-600">SĐT: {order.phoneNumber}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-sm text-gray-600 mb-1">Tổng tiền:</p>
                    <p className="text-2xl font-bold text-primary-600 flex items-center">
                      <DollarSign className="h-5 w-5" />
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate(`/orders/${order.orderCode}`)}
                    className="btn-secondary px-4 py-2 flex items-center space-x-2"
                  >
                    <span>Chi tiết</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center space-x-2 mt-8">
            <button
              onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
              disabled={currentPage === 0}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Trước
            </button>

            <span className="text-gray-700 font-medium px-4">
              Trang {currentPage + 1} / {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
              disabled={currentPage >= totalPages - 1}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Sau
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;
