import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { BookOpen, LogOut, User, Home, BookMarked, ShoppingCart, Package, ClipboardList, BarChart3 } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { getCartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const cartCount = getCartCount();

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2 group">
              <BookOpen className="h-8 w-8 text-primary-600 group-hover:text-primary-700 transition-colors" />
              <span className="text-xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors">
                BookStore
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-4">
            <Link
              to="/"
              className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                isActive('/')
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Home className="h-4 w-4" />
              <span className="font-medium">Trang chủ</span>
            </Link>

            {/* Cart Icon */}
            <Link
              to="/cart"
              className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors relative ${
                isActive('/cart')
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="font-medium">Giỏ hàng</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <>
                {/* Orders Link - For all users */}
                <Link
                  to="/orders"
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                    isActive('/orders')
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Package className="h-4 w-4" />
                  <span className="font-medium">Đơn hàng</span>
                </Link>

                {isAdmin() && (
                  <>
                    <Link
                      to="/admin/books"
                      className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                        isActive('/admin/books')
                          ? 'bg-primary-100 text-primary-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <BookMarked className="h-4 w-4" />
                      <span className="font-medium">Quản lý sách</span>
                    </Link>
                    <Link
                      to="/admin/orders"
                      className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                        isActive('/admin/orders')
                          ? 'bg-primary-100 text-primary-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <ClipboardList className="h-4 w-4" />
                      <span className="font-medium">Quản lý đơn</span>
                    </Link>
                    <Link
                      to="/admin/statistics"
                      className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                        isActive('/admin/statistics')
                          ? 'bg-primary-100 text-primary-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <BarChart3 className="h-4 w-4" />
                      <span className="font-medium">Thống kê</span>
                    </Link>
                  </>
                )}

                <div className="flex items-center space-x-3 pl-3 border-l border-gray-300">
                  <Link
                    to="/profile"
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                      isActive('/profile')
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <User className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      {user.email}
                    </span>
                    {isAdmin() && (
                      <span className="px-2 py-1 text-xs font-semibold text-primary-700 bg-primary-100 rounded-full">
                        ADMIN
                      </span>
                    )}
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="font-medium">Đăng xuất</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition-colors"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

