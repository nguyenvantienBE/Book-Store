import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/orderService';
import { paymentService } from '../services/paymentService';
import { profileService } from '../services/profileService';
import toast from 'react-hot-toast';
import { ShoppingCart, MapPin, Phone, FileText, CreditCard, Loader2, User } from 'lucide-react';

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [useDefaultAddress, setUseDefaultAddress] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [formData, setFormData] = useState({
    shippingAddress: '',
    phoneNumber: '',
    note: '',
    paymentMethod: 'VNPAY',
  });

  // Load user profile
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await profileService.getProfile();
        const profile = response.data;
        setProfileData(profile);

        // If profile has address, pre-fill the form
        if (profile.province && profile.district && profile.ward && profile.address) {
          const fullAddress = `${profile.address}, ${profile.ward}, ${profile.district}, ${profile.province}`;
          setFormData(prev => ({
            ...prev,
            shippingAddress: fullAddress,
            phoneNumber: profile.phone || '',
          }));
          setUseDefaultAddress(true);
        }
      } catch (error) {
        console.error('Error loading profile:', error);
        // Don't show error, just let user enter manually
      }
    };
    loadProfile();
  }, []);

  const handleUseDefaultAddressChange = (e) => {
    const checked = e.target.checked;
    setUseDefaultAddress(checked);

    if (checked && profileData) {
      // Use default address from profile
      if (profileData.province && profileData.district && profileData.ward && profileData.address) {
        const fullAddress = `${profileData.address}, ${profileData.ward}, ${profileData.district}, ${profileData.province}`;
        setFormData(prev => ({
          ...prev,
          shippingAddress: fullAddress,
          phoneNumber: profileData.phone || prev.phoneNumber,
        }));
      } else {
        toast.error('Bạn chưa cập nhật địa chỉ mặc định!');
        setUseDefaultAddress(false);
      }
    } else {
      // Clear to manual input
      setFormData(prev => ({
        ...prev,
        shippingAddress: '',
        phoneNumber: '',
      }));
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      toast.error('Giỏ hàng trống!');
      return;
    }

    setLoading(true);

    try {
      // Create order
      const orderData = {
        items: cartItems.map((item) => ({
          bookId: item.id,
          quantity: item.quantity,
        })),
        shippingAddress: formData.shippingAddress,
        phoneNumber: formData.phoneNumber,
        note: formData.note,
        paymentMethod: formData.paymentMethod,
      };

      const orderResponse = await orderService.createOrder(orderData);
      const order = orderResponse.data;

      toast.success('Đơn hàng đã được tạo!');

      // If payment method is VNPay, redirect to payment
      if (formData.paymentMethod === 'VNPAY') {
        const paymentResponse = await paymentService.createVNPayPayment(
          order.orderCode,
          Math.round(order.totalAmount)
        );
        const paymentUrl = paymentResponse.data.paymentUrl;

        // Clear cart before redirect
        clearCart();

        // Redirect to VNPay
        window.location.href = paymentUrl;
      } else {
        // COD - Clear cart and redirect to success page
        clearCart();
        navigate(`/payment-success?orderCode=${order.orderCode}`);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.response?.data?.message || 'Thanh toán thất bại!');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[calc(100vh-128px)] flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-primary-50 p-6">
        <ShoppingCart className="h-24 w-24 text-gray-400 mb-6" />
        <h2 className="text-3xl font-bold text-gray-800 mb-3">Giỏ hàng trống</h2>
        <p className="text-lg text-gray-600 mb-8">Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán.</p>
        <button onClick={() => navigate('/')} className="btn-primary px-8 py-3 text-lg">
          Về trang chủ
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-128px)] bg-gradient-to-br from-gray-50 to-primary-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">Thanh toán</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Form */}
          <div className="lg:col-span-2 bg-white rounded-3xl shadow-2xl p-6 lg:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Thông tin giao hàng</h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Use Default Address Checkbox */}
              {profileData && profileData.province && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <label className="flex items-start space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useDefaultAddress}
                      onChange={handleUseDefaultAddressChange}
                      className="mt-1 h-5 w-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                    />
                    <div>
                      <p className="font-medium text-gray-900">Sử dụng địa chỉ mặc định</p>
                      <p className="text-sm text-gray-600 mt-1">
                        {profileData.address}, {profileData.ward}, {profileData.district}, {profileData.province}
                      </p>
                      <p className="text-sm text-gray-600">SĐT: {profileData.phone}</p>
                    </div>
                  </label>
                </div>
              )}

              {!profileData?.province && (
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <User className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-yellow-800">
                        Bạn chưa cập nhật địa chỉ mặc định
                      </p>
                      <Link
                        to="/profile"
                        className="text-sm text-primary-600 hover:text-primary-700 font-medium mt-1 inline-block"
                      >
                        Cập nhật ngay →
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {/* Shipping Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                  <MapPin className="h-5 w-5 text-primary-600" />
                  <span>Địa chỉ giao hàng *</span>
                </label>
                <textarea
                  name="shippingAddress"
                  value={formData.shippingAddress}
                  onChange={handleChange}
                  required
                  rows="3"
                  className="input-field"
                  placeholder="Nhập địa chỉ giao hàng đầy đủ..."
                  disabled={useDefaultAddress}
                />
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                  <Phone className="h-5 w-5 text-primary-600" />
                  <span>Số điện thoại *</span>
                </label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  required
                  className="input-field"
                  placeholder="Nhập số điện thoại..."
                  disabled={useDefaultAddress}
                />
              </div>

              {/* Note */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-primary-600" />
                  <span>Ghi chú</span>
                </label>
                <textarea
                  name="note"
                  value={formData.note}
                  onChange={handleChange}
                  rows="2"
                  className="input-field"
                  placeholder="Ghi chú thêm cho đơn hàng (nếu có)..."
                />
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center space-x-2">
                  <CreditCard className="h-5 w-5 text-primary-600" />
                  <span>Phương thức thanh toán *</span>
                </label>
                <div className="space-y-3">
                  <label className="flex items-center p-4 border-2 border-gray-300 rounded-lg cursor-pointer hover:border-primary-600 transition-colors">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="VNPAY"
                      checked={formData.paymentMethod === 'VNPAY'}
                      onChange={handleChange}
                      className="mr-3 h-5 w-5 text-primary-600"
                    />
                    <div>
                      <p className="font-semibold text-gray-900">Thanh toán VNPay</p>
                      <p className="text-sm text-gray-600">Thanh toán qua cổng VNPay (ATM, Visa, QR Code)</p>
                    </div>
                  </label>
                  <label className="flex items-center p-4 border-2 border-gray-300 rounded-lg cursor-pointer hover:border-primary-600 transition-colors">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={formData.paymentMethod === 'COD'}
                      onChange={handleChange}
                      className="mr-3 h-5 w-5 text-primary-600"
                    />
                    <div>
                      <p className="font-semibold text-gray-900">Thanh toán khi nhận hàng (COD)</p>
                      <p className="text-sm text-gray-600">Thanh toán tiền mặt khi nhận hàng</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-4 text-lg font-semibold flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span>Đang xử lý...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="h-6 w-6" />
                    <span>Xác nhận thanh toán</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-2xl p-6 sticky top-24">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Đơn hàng</h2>

              <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex space-x-3 pb-4 border-b border-gray-200">
                    <div className="flex-shrink-0">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-16 h-20 object-cover rounded-lg shadow-sm"
                        />
                      ) : (
                        <div className="w-16 h-20 bg-primary-100 rounded-lg flex items-center justify-center">
                          <ShoppingCart className="h-8 w-8 text-primary-600 opacity-50" />
                        </div>
                      )}
                    </div>
                    <div className="flex-grow">
                      <p className="font-semibold text-gray-900 line-clamp-2">{item.title}</p>
                      <p className="text-sm text-gray-600">x{item.quantity}</p>
                      <p className="text-sm font-semibold text-primary-600 mt-1">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t-2 border-gray-200 pt-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-gray-700">Tạm tính:</span>
                  <span className="font-semibold text-gray-900">{formatPrice(getTotalPrice())}</span>
                </div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-gray-700">Phí vận chuyển:</span>
                  <span className="font-semibold text-green-600">Miễn phí</span>
                </div>
                <div className="flex justify-between items-center text-xl font-bold border-t-2 border-gray-200 pt-4">
                  <span className="text-gray-900">Tổng cộng:</span>
                  <span className="text-primary-600">{formatPrice(getTotalPrice())}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
