# BookStore Frontend

Modern React application for book management system with OTP registration and JWT authentication.

## 🎨 Features

- ✨ Modern UI with Tailwind CSS
- 🔐 Authentication (Login/Register with OTP)
- 📚 Book listing and search
- 👨‍💼 Admin panel for book management (CRUD)
- 🔔 Real-time notifications via WebSocket
- 📱 Fully responsive design
- ⚡ Fast development with Vite

## 🚀 Tech Stack

- **React 19** - UI Library
- **Vite** - Build tool
- **React Router DOM** - Routing
- **Tailwind CSS 4** - Styling
- **Axios** - HTTP client
- **STOMP/SockJS** - WebSocket
- **React Hot Toast** - Notifications
- **Lucide React** - Icons

## 📦 Installation

```bash
npm install
```

## 🛠️ Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 🏗️ Build

```bash
npm run build
```

## 📁 Project Structure

```
src/
├── components/       # Reusable components
│   ├── Layout.jsx
│   ├── Navbar.jsx
│   ├── LoadingSpinner.jsx
│   └── ProtectedRoute.jsx
├── pages/           # Page components
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   └── AdminBooks.jsx
├── services/        # API services
│   ├── api.js
│   ├── authService.js
│   ├── bookService.js
│   └── websocketService.js
├── context/         # React Context
│   └── AuthContext.jsx
├── App.jsx          # Main app component
├── main.jsx         # Entry point
└── index.css        # Global styles
```

## 🎯 Key Features

### Authentication
- Register with email OTP verification
- Login with JWT token
- Protected routes for authenticated users
- Admin-only routes

### Book Management
- Browse books with pagination
- Search functionality
- Admin CRUD operations
- Real-time updates via WebSocket

### UI/UX
- Beautiful gradient backgrounds
- Smooth animations
- Toast notifications
- Loading states
- Responsive design

## 🔑 API Endpoints

- `POST /api/auth/register-request-otp` - Request OTP
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/set-password` - Set password
- `POST /api/auth/login` - Login
- `GET /api/books` - Get all books
- `GET /api/books/search` - Search books
- `POST /api/books` - Create book (Admin)
- `PUT /api/books/:id` - Update book (Admin)
- `DELETE /api/books/:id` - Delete book (Admin)

## 👤 Default Users

After backend initialization, you can login with:

**Admin:**
- Email: admin@bookstore.com
- Password: admin123

**User:**
- Email: user@bookstore.com
- Password: user123

## 🌐 WebSocket

Real-time notifications are delivered via WebSocket at `/ws` endpoint.

## 📝 License

MIT
