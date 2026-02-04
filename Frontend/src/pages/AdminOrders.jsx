import { useState, useEffect, useCallback } from 'react';
import { orderService } from '../services/orderService';
import toast from 'react-hot-toast';
import { Package, Calendar, DollarSign, User, Phone, MapPin, ChevronDown, ChevronUp, Check, X, Truck, Clock } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await orderService.getAllOrders(currentPage, 10);
      setOrders(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Không thể tải danh sách đơn hàng!');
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

  const statusConfig = {
    PENDING: {
      label: 'Chờ xác nhận',
      color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      icon: Clock,
      nextStatuses: ['CONFIRMED', 'CANCELLED'],
    },
    PAID: {
      label: 'Đã thanh toán',
      color: 'bg-blue-100 text-blue-800 border-blue-300',
      icon: Check,
      nextStatuses: ['CONFIRMED', 'CANCELLED'],
    },
    CONFIRMED: {
      label: 'Đã xác nhận',
      color: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      icon: Check,
      nextStatuses: ['PROCESSING', 'CANCELLED'],
    },
    PROCESSING: {
      label: 'Đang xử lý',
      color: 'bg-purple-100 text-purple-800 border-purple-300',
      icon: Package,
      nextStatuses: ['SHIPPING', 'CANCELLED'],
    },
    SHIPPING: {
      label: 'Đang giao hàng',
      color: 'bg-cyan-100 text-cyan-800 border-cyan-300',
      icon: Truck,
      nextStatuses: ['DELIVERED', 'CANCELLED'],
    },
    DELIVERED: {
      label: 'Đã giao hàng',
      color: 'bg-green-100 text-green-800 border-green-300',
      icon: Check,
      nextStatuses: ['COMPLETED'],
    },
    COMPLETED: {
      label: 'Hoàn thành',
      color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      icon: Check,
      nextStatuses: [],
    },
    CANCELLED: {
      label: 'Đã hủy',
      color: 'bg-red-100 text-red-800 border-red-300',
      icon: X,
      nextStatuses: [],
    },
    FAILED: {
      label: 'Thất bại',
      color: 'bg-red-100 text-red-800 border-red-300',
      icon: X,
      nextStatuses: ['PENDING', 'CANCELLED'],
    },
  };

  const getStatusBadge = (status) => {
    const config = statusConfig[status] || statusConfig.PENDING;
    const Icon = config.icon;
    return (
      <span className={`px-4 py-2 rounded-full text-sm font-semibold border-2 flex items-center space-x-2 ${config.color}`}>
        <Icon className="h-4 w-4" />
        <span>{config.label}</span>
      </span>
    );
  };

  const handleUpdateStatus = async (orderId, orderCode, newStatus) => {
    try {
      await orderService.updateOrderStatus(orderCode, newStatus);
      toast.success(`Đã cập nhật trạng thái đơn hàng thành công!`);
      fetchOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error(error.response?.data?.message || 'Không thể cập nhật trạng thái!');
    }
  };

  const getPaymentMethodBadge = (method) => {
    const methodConfig = {
      VNPAY: { label: 'VNPay', color: 'bg-blue-100 text-blue-800' },
      COD: { label: 'COD', color: 'bg-purple-100 text-purple-800' },
    };
    const config = methodConfig[method] || { label: method, color: 'bg-gray-100 text-gray-800' };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const toggleExpand = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const filteredOrders = filterStatus === 'ALL' 
    ? orders 
    : orders.filter(order => order.status === filterStatus);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-128px)] bg-gradient-to-br from-gray-50 to-primary-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-2">Quản lý đơn hàng</h1>
          <p className="text-gray-600 text-lg">Xem và xử lý tất cả đơn hàng trong hệ thống</p>
        </div>

        {/* Filter */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Lọc theo trạng thái:</h3>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setFilterStatus('ALL')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filterStatus === 'ALL'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Tất cả ({orders.length})
            </button>
            {Object.entries(statusConfig).map(([key, config]) => {
              const count = orders.filter(o => o.status === key).length;
              if (count === 0) return null;
              return (
                <button
                  key={key}
                  onClick={() => setFilterStatus(key)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    filterStatus === key
                      ? config.color
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {config.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Package className="h-24 w-24 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">Không có đơn hàng nào</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => {
              const isExpanded = expandedOrder === order.id;
              const config = statusConfig[order.status] || statusConfig.PENDING;

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-200"
                >
                  {/* Order Header */}
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex-grow">
                        <div className="flex items-center space-x-3 mb-2">
                          <Package className="h-6 w-6 text-primary-600" />
                          <h2 className="text-xl font-bold text-gray-900">{order.orderCode}</h2>
                          {order.payment && getPaymentMethodBadge(order.payment.paymentMethod)}
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-gray-600">
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(order.createdAt)}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4" />
                            <span>{order.user.email}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <DollarSign className="h-4 w-4" />
                            <span className="font-semibold text-primary-600">{formatPrice(order.totalAmount)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        {getStatusBadge(order.status)}
                        <button
                          onClick={() => toggleExpand(order.id)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-5 w-5 text-gray-600" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-gray-600" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="p-6 bg-gray-50">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                        {/* Customer Info */}
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                          <h3 className="text-lg font-semibold text-gray-900 mb-3">Thông tin khách hàng</h3>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-start space-x-2">
                              <MapPin className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-700">{order.shippingAddress}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Phone className="h-4 w-4 text-gray-500" />
                              <span className="text-gray-700">{order.phoneNumber}</span>
                            </div>
                            {order.note && (
                              <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                                <p className="text-xs text-gray-600 mb-1">Ghi chú:</p>
                                <p className="text-sm text-gray-800">{order.note}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Order Items */}
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                          <h3 className="text-lg font-semibold text-gray-900 mb-3">Sản phẩm ({order.items.length})</h3>
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {order.items.map((item) => (
                              <div key={item.id} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                                <div className="flex-shrink-0 w-12 h-16 bg-primary-100 rounded overflow-hidden">
                                  {item.book.imageUrl ? (
                                    <img
                                      src={item.book.imageUrl}
                                      alt={item.book.title}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <Package className="h-full w-full p-2 text-primary-600 opacity-50" />
                                  )}
                                </div>
                                <div className="flex-grow min-w-0">
                                  <p className="font-medium text-gray-900 text-sm truncate">{item.book.title}</p>
                                  <p className="text-xs text-gray-600">x{item.quantity} - {formatPrice(item.price)}</p>
                                </div>
                                <div className="text-sm font-semibold text-primary-600">
                                  {formatPrice(item.subtotal)}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Status Actions */}
                      {config.nextStatuses.length > 0 && (
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                          <h3 className="text-lg font-semibold text-gray-900 mb-3">Cập nhật trạng thái</h3>
                          <div className="flex flex-wrap gap-3">
                            {config.nextStatuses.map((nextStatus) => {
                              const nextConfig = statusConfig[nextStatus];
                              const NextIcon = nextConfig.icon;
                              return (
                                <button
                                  key={nextStatus}
                                  onClick={() => handleUpdateStatus(order.id, order.orderCode, nextStatus)}
                                  className={`px-4 py-2 rounded-lg font-medium border-2 transition-all hover:scale-105 flex items-center space-x-2 ${nextConfig.color}`}
                                >
                                  <NextIcon className="h-4 w-4" />
                                  <span>{nextConfig.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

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

export default AdminOrders;
