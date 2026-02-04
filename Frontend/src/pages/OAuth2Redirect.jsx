import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const OAuth2Redirect = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    const error = searchParams.get('error');

    if (token) {
      // Save token
      localStorage.setItem('token', token);
      
      // Decode JWT to get user info (simple decode, not verification)
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const user = {
          email: payload.sub,
          roles: payload.roles || []
        };
        localStorage.setItem('user', JSON.stringify(user));
        
        toast.success('Đăng nhập thành công với Google!');
        setTimeout(() => {
          navigate('/');
          window.location.reload(); // Reload to update auth context
        }, 100);
      } catch (e) {
        console.error('Error decoding token:', e);
        toast.error('Lỗi xử lý token!');
        navigate('/login');
      }
    } else if (error) {
      toast.error('Đăng nhập Google thất bại!');
      navigate('/login');
    } else {
      navigate('/login');
    }
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-gray-50">
      <div className="text-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-lg text-gray-600">Đang xử lý đăng nhập với Google...</p>
      </div>
    </div>
  );
};

export default OAuth2Redirect;
