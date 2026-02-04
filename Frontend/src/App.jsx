import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartContextProvider } from './context/CartContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminBooks from './pages/AdminBooks';
import AdminOrders from './pages/AdminOrders';
import Statistics from './pages/Statistics';
import BookDetail from './pages/BookDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFailed from './pages/PaymentFailed';
import OrderHistory from './pages/OrderHistory';
import Profile from './pages/Profile';
import OAuth2Redirect from './pages/OAuth2Redirect';

function App() {
  return (
    <AuthProvider>
      <CartContextProvider>
        <Router>
          <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/oauth2/redirect" element={<OAuth2Redirect />} />

            {/* Protected Routes with Layout */}
            <Route
              path="/"
              element={
                <Layout>
                  <Home />
                </Layout>
              }
            />

            <Route
              path="/book/:id"
              element={
                <Layout>
                  <BookDetail />
                </Layout>
              }
            />

            <Route
              path="/cart"
              element={
                <Layout>
                  <Cart />
                </Layout>
              }
            />

            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Checkout />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <Layout>
                    <OrderHistory />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Profile />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/payment-success"
              element={
                <Layout>
                  <PaymentSuccess />
                </Layout>
              }
            />

            <Route
              path="/payment-failed"
              element={
                <Layout>
                  <PaymentFailed />
                </Layout>
              }
            />

            <Route
              path="/admin/books"
              element={
                <ProtectedRoute requireAdmin>
                  <Layout>
                    <AdminBooks />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute requireAdmin>
                  <Layout>
                    <AdminOrders />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/statistics"
              element={
                <ProtectedRoute requireAdmin>
                  <Layout>
                    <Statistics />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Catch all - redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </CartContextProvider>
    </AuthProvider>
  );
}

export default App;
