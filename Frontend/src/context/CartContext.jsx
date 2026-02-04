import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartContextProvider');
  }
  return context;
};

export const CartContextProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // Load user info and cart from localStorage on mount and when user changes
  useEffect(() => {
    const loadUserCart = () => {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        
        // If user changed, load their cart
        if (!currentUser || currentUser.id !== user.id) {
          setCurrentUser(user);
          
          // Load cart for this specific user
          const userCartKey = `cart_${user.id}`;
          const savedCart = localStorage.getItem(userCartKey);
          if (savedCart) {
            setCartItems(JSON.parse(savedCart));
          } else {
            setCartItems([]);
          }
        }
      } else {
        // User logged out, clear cart
        if (currentUser) {
          setCurrentUser(null);
          setCartItems([]);
        }
      }
    };

    loadUserCart();

    // Listen for storage changes (login/logout from other tabs)
    window.addEventListener('storage', loadUserCart);
    
    // Check for user changes periodically (for same tab)
    const interval = setInterval(loadUserCart, 1000);

    return () => {
      window.removeEventListener('storage', loadUserCart);
      clearInterval(interval);
    };
  }, [currentUser]);

  // Save cart to localStorage whenever it changes (user-specific)
  useEffect(() => {
    if (currentUser) {
      const userCartKey = `cart_${currentUser.id}`;
      localStorage.setItem(userCartKey, JSON.stringify(cartItems));
    }
  }, [cartItems, currentUser]);

  const addToCart = (book, quantity = 1) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === book.id);

      if (existingItem) {
        // Update quantity if book already in cart
        const newQuantity = existingItem.quantity + quantity;
        
        // Check if exceeds available stock
        if (newQuantity > book.quantity) {
          toast.error(`Chỉ còn ${book.quantity} cuốn trong kho!`);
          return prevItems;
        }

        toast.success('Đã cập nhật số lượng trong giỏ hàng!');
        return prevItems.map((item) =>
          item.id === book.id
            ? { ...item, quantity: newQuantity }
            : item
        );
      } else {
        // Add new book to cart
        if (quantity > book.quantity) {
          toast.error(`Chỉ còn ${book.quantity} cuốn trong kho!`);
          return prevItems;
        }

        toast.success('Đã thêm sách vào giỏ hàng!');
        return [...prevItems, { ...book, quantity }];
      }
    });
  };

  const removeFromCart = (bookId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== bookId));
    toast.success('Đã xóa sách khỏi giỏ hàng!');
  };

  const updateQuantity = (bookId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(bookId);
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === bookId) {
          // Check if exceeds available stock
          const book = item;
          if (quantity > book.quantity) {
            toast.error(`Chỉ còn ${book.quantity} cuốn trong kho!`);
            return item;
          }
          return { ...item, quantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
    if (currentUser) {
      const userCartKey = `cart_${currentUser.id}`;
      localStorage.removeItem(userCartKey);
    }
    toast.success('Đã xóa toàn bộ giỏ hàng!');
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const getTotalItems = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getTotalPrice,
    getCartCount,
    getTotalItems,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
