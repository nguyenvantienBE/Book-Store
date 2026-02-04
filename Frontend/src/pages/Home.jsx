import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookService } from '../services/bookService';
import { useCart } from '../context/CartContext';
import websocketService from '../services/websocketService';
import toast from 'react-hot-toast';
import { Search, BookOpen, User, Calendar, Bell, ShoppingCart, Eye, Tag } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const Home = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    const loadBooks = async () => {
      try {
        setLoading(true);
        const response = await bookService.getAllBooks(currentPage, 12);
        setBooks(response.data.content || []);
        setTotalPages(response.data.totalPages || 0);
      } catch (error) {
        console.error('Error loading books:', error);
        toast.error('Không thể tải danh sách sách!');
      } finally {
        setLoading(false);
      }
    };

    loadBooks();
    
    // Connect to WebSocket for real-time notifications
    websocketService.connect((notification) => {
      console.log('Received notification:', notification);
      toast.custom((t) => (
        <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-white shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}>
          <div className="flex-1 w-0 p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0 pt-0.5">
                <Bell className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {notification.title}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {notification.message}
                </p>
              </div>
            </div>
          </div>
        </div>
      ));
      
      // Refresh books list
      loadBooks();
    });

    return () => {
      websocketService.disconnect();
    };
  }, [currentPage]);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await bookService.getAllBooks(currentPage, 12);
      setBooks(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
    } catch {
      toast.error('Không thể tải danh sách sách!');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      fetchBooks();
      return;
    }

    try {
      setLoading(true);
      const response = await bookService.searchBooks(searchQuery, 0, 12);
      setBooks(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
      setCurrentPage(0);
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Tìm kiếm thất bại!');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const handleViewDetails = (bookId) => {
    navigate(`/book/${bookId}`);
  };

  const handleAddToCart = (book, e) => {
    e.stopPropagation();
    if (book.quantity > 0) {
      addToCart(book, 1);
    } else {
      toast.error('Sách hiện đang hết hàng!');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold text-gray-900">
          Chào mừng đến với BookStore
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Khám phá thế giới sách phong phú với hàng ngàn đầu sách đa dạng
        </p>
      </div>

      {/* Search Bar */}
      <div className="max-w-2xl mx-auto">
        <form onSubmit={handleSearch} className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-12 py-3 text-lg"
            placeholder="Tìm kiếm sách theo tên, tác giả hoặc ISBN..."
          />
          <button
            type="submit"
            className="absolute inset-y-0 right-0 px-6 bg-primary-600 text-white rounded-r-lg hover:bg-primary-700 transition-colors font-medium"
          >
            Tìm kiếm
          </button>
        </form>
      </div>

      {/* Books Grid */}
      {loading ? (
        <LoadingSpinner size="lg" />
      ) : books.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Không tìm thấy sách nào</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book) => (
              <div
                key={book.id}
                onClick={() => handleViewDetails(book.id)}
                className="card group hover:scale-105 hover:shadow-xl transform transition-all duration-200 cursor-pointer flex flex-col"
              >
                {/* Book Image */}
                <div className="h-64 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                  {book.imageUrl ? (
                    <img
                      src={book.imageUrl}
                      alt={book.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : (
                    <BookOpen className="h-16 w-16 text-primary-600 opacity-50" />
                  )}
                  <div style={{ display: 'none' }} className="w-full h-full flex items-center justify-center">
                    <BookOpen className="h-16 w-16 text-primary-600 opacity-50" />
                  </div>
                </div>
                
                <div className="flex-1 flex flex-col">
                  <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
                    {book.title}
                  </h3>
                  
                  <div className="space-y-2 text-sm text-gray-600 mb-3">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4" />
                      <span className="line-clamp-1">{book.author}</span>
                    </div>
                    
                    {book.category && (
                      <div className="flex items-center space-x-2">
                        <Tag className="h-4 w-4" />
                        <span className="line-clamp-1">{book.category}</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Price */}
                  <div className="mt-auto">
                    <div className="flex items-baseline justify-between mb-3">
                      <span className="text-2xl font-bold text-primary-600">
                        {formatPrice(book.price)}
                      </span>
                      <span className={`text-sm ${book.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {book.quantity > 0 ? `Còn ${book.quantity}` : 'Hết hàng'}
                      </span>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleViewDetails(book.id)}
                        className="flex items-center justify-center space-x-1 px-3 py-2 border-2 border-primary-600 text-primary-600 rounded-lg hover:bg-primary-50 transition-colors text-sm font-medium"
                      >
                        <Eye className="h-4 w-4" />
                        <span>Chi tiết</span>
                      </button>
                      <button
                        onClick={(e) => handleAddToCart(book, e)}
                        disabled={book.quantity === 0}
                        className="flex items-center justify-center space-x-1 px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ShoppingCart className="h-4 w-4" />
                        <span>Giỏ hàng</span>
                      </button>
                    </div>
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
        </>
      )}
    </div>
  );
};

export default Home;

