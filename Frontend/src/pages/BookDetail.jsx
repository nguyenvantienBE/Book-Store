import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookService } from '../services/bookService';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import { 
  ArrowLeft, 
  ShoppingCart, 
  BookOpen, 
  User, 
  Calendar,
  Package,
  Tag,
  FileText,
  Barcode
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const loadBook = async () => {
      try {
        setLoading(true);
        const response = await bookService.getBookById(id);
        setBook(response.data);
      } catch (error) {
        console.error('Error loading book:', error);
        toast.error('Không thể tải thông tin sách!');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    loadBook();
  }, [id, navigate]);

  const handleAddToCart = () => {
    if (book && quantity > 0) {
      addToCart(book, quantity);
    }
  };

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity < 1) {
      setQuantity(1);
    } else if (newQuantity > book.quantity) {
      toast.error(`Chỉ còn ${book.quantity} cuốn trong kho!`);
      setQuantity(book.quantity);
    } else {
      setQuantity(newQuantity);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!book) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-primary-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors group"
        >
          <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Quay lại danh sách</span>
        </button>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="grid md:grid-cols-2 gap-8 p-8 lg:p-12">
            {/* Book Image */}
            <div className="flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl p-8 shadow-inner">
              {book.imageUrl ? (
                <img
                  src={book.imageUrl}
                  alt={book.title}
                  className="max-h-[500px] w-auto object-contain rounded-xl shadow-2xl hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-[500px] text-primary-400">
                  <BookOpen className="h-40 w-40 mb-6 animate-pulse" />
                  <p className="text-lg font-medium">Chưa có hình ảnh</p>
                </div>
              )}
              <div style={{ display: 'none' }} className="flex flex-col items-center justify-center h-[500px] text-primary-400">
                <BookOpen className="h-40 w-40 mb-6 animate-pulse" />
                <p className="text-lg font-medium">Không thể tải hình ảnh</p>
              </div>
            </div>

            {/* Book Info */}
            <div className="space-y-6">
              {/* Title & Category */}
              <div>
                <h1 className="text-4xl lg:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
                  {book.title}
                </h1>
                {book.category && (
                  <span className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-primary-100 to-primary-200 text-primary-700 rounded-full text-sm font-semibold shadow-sm">
                    <Tag className="h-4 w-4 mr-2" />
                    {book.category}
                  </span>
                )}
              </div>

              {/* Price Card */}
              <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 shadow-xl">
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className="text-primary-100 text-sm font-medium mb-1">Giá bán</p>
                    <span className="text-4xl lg:text-5xl font-bold text-white">
                      {formatPrice(book.price)}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-primary-100 text-sm font-medium mb-1">Tồn kho</p>
                    <span className={`text-2xl font-bold ${book.quantity > 0 ? 'text-green-300' : 'text-red-300'}`}>
                      {book.quantity > 0 ? `${book.quantity} cuốn` : 'Hết hàng'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
                  <div className="flex items-start space-x-3">
                    <div className="bg-primary-100 rounded-lg p-2">
                      <User className="h-5 w-5 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 font-medium mb-1">Tác giả</p>
                      <p className="font-semibold text-gray-900">{book.author}</p>
                    </div>
                  </div>
                </div>

                {book.isbn && (
                  <div className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
                    <div className="flex items-start space-x-3">
                      <div className="bg-primary-100 rounded-lg p-2">
                        <Barcode className="h-5 w-5 text-primary-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 font-medium mb-1">ISBN</p>
                        <p className="font-semibold text-gray-900 text-sm">{book.isbn}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
                  <div className="flex items-start space-x-3">
                    <div className="bg-primary-100 rounded-lg p-2">
                      <Calendar className="h-5 w-5 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 font-medium mb-1">Xuất bản</p>
                      <p className="font-semibold text-gray-900">
                        {formatDate(book.publishedDate)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
                  <div className="flex items-start space-x-3">
                    <div className="bg-primary-100 rounded-lg p-2">
                      <Package className="h-5 w-5 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 font-medium mb-1">Trạng thái</p>
                      <p className={`font-semibold ${book.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {book.quantity > 0 ? 'Còn hàng' : 'Hết hàng'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quantity Selector & Add to Cart */}
              {book.quantity > 0 && (
                <div className="space-y-4 pt-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Số lượng mua
                    </label>
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => handleQuantityChange(quantity - 1)}
                        className="w-12 h-12 rounded-xl border-2 border-gray-300 flex items-center justify-center hover:bg-gray-50 hover:border-primary-500 transition-all font-bold text-lg"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={book.quantity}
                        value={quantity}
                        onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                        className="w-24 h-12 text-center text-xl font-bold border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                      <button
                        onClick={() => handleQuantityChange(quantity + 1)}
                        className="w-12 h-12 rounded-xl border-2 border-gray-300 flex items-center justify-center hover:bg-gray-50 hover:border-primary-500 transition-all font-bold text-lg"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    className="w-full bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white py-4 rounded-2xl flex items-center justify-center space-x-3 text-lg font-bold shadow-xl hover:shadow-2xl transform hover:-translate-y-0.5 transition-all"
                  >
                    <ShoppingCart className="h-6 w-6" />
                    <span>Thêm vào giỏ hàng</span>
                  </button>
                </div>
              )}

              {book.quantity === 0 && (
                <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 text-center">
                  <p className="text-red-600 font-bold text-lg">⚠️ Sách hiện đang hết hàng</p>
                  <p className="text-red-500 text-sm mt-1">Vui lòng quay lại sau</p>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          {book.description && (
            <div className="border-t border-gray-200 bg-gray-50 p-8 lg:p-12">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-primary-100 rounded-lg p-2">
                  <FileText className="h-6 w-6 text-primary-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900">Mô tả sách</h2>
              </div>
              <p className="text-gray-700 text-lg leading-relaxed whitespace-pre-line">
                {book.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookDetail;
