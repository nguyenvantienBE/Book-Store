import { useNavigate, useSearchParams } from 'react-router-dom';
import { XCircle, ArrowLeft, ShoppingCart } from 'lucide-react';

const PaymentFailed = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderCode = searchParams.get('orderCode');
  const message = searchParams.get('message') || 'Thanh toán thất bại';

  return (
    <div className="min-h-[calc(100vh-128px)] bg-gradient-to-br from-red-50 to-primary-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl p-8 text-center animate-fade-in">
        <div className="mb-6">
          <XCircle className="h-24 w-24 text-red-500 mx-auto animate-pulse" />
        </div>

        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Thanh toán thất bại!</h1>
        <p className="text-lg text-gray-600 mb-4">{decodeURIComponent(message)}</p>
        
        {orderCode && (
          <div className="bg-gray-50 rounded-2xl p-6 mb-8">
            <p className="text-gray-700">
              Mã đơn hàng: <span className="font-semibold text-gray-900">{orderCode}</span>
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Đơn hàng của bạn đã được tạo nhưng thanh toán không thành công. 
              Vui lòng thử lại hoặc chọn phương thức thanh toán khác.
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => navigate('/cart')} 
            className="btn-primary px-8 py-3 text-lg flex items-center justify-center space-x-2"
          >
            <ShoppingCart className="h-5 w-5" />
            <span>Quay lại giỏ hàng</span>
          </button>
          <button 
            onClick={() => navigate('/')} 
            className="btn-secondary px-8 py-3 text-lg flex items-center justify-center space-x-2"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Về trang chủ</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailed;
