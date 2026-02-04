# Library Management System - Backend

Full-stack Book Management System with OTP-based registration, JWT authentication, role-based authorization, and WebSocket real-time notifications.

## 🎯 Features

### Book Management
- ✅ View books (public access)
- ✅ Search books by title, author, or category
- ✅ Pagination and sorting
- ✅ CRUD operations (ADMIN only)
- ✅ Real-time WebSocket notifications on book changes

### Authentication & Authorization
- ✅ OTP-based email registration (MySQL-backed)
- ✅ JWT stateless authentication
- ✅ BCrypt password hashing
- ✅ Role-based access control (USER / ADMIN)

### Real-Time Features
- ✅ WebSocket/STOMP notifications
- ✅ Broadcasts on book create/update/delete

## 🛠️ Tech Stack

- **Java 17**
- **Spring Boot 3.3.7**
- **Spring Security** (JWT)
- **Spring Data JPA** (Hibernate)
- **MySQL** (with JPA auto-generation)
- **JavaMailSender** (SMTP)
- **WebSocket/STOMP**
- **JWT (jjwt 0.12.6)**
- **Lombok**
- **Maven**

## 📋 Prerequisites

1. **Java 17** installed
2. **MySQL** running on `localhost:3306`
3. **Mailpit** (for local email testing) OR Gmail SMTP credentials

### Setup MySQL

```sql
CREATE DATABASE library_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Setup Mailpit (Recommended for Local Development)

Using Docker:
```bash
docker run -d --name mailpit -p 1025:1025 -p 8025:8025 axllent/mailpit
```

Then access Mailpit UI at: http://localhost:8025

## 🚀 Installation & Running

### 1. Configure Database (Optional)

Update `src/main/resources/application.yml` if needed:
```yaml
spring:
  datasource:
    url: jdbc:mysql://127.0.0.1:3306/library_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true&createDatabaseIfNotExist=true
    username: root
    password: # Your MySQL password here
```

### 2. Configure Email (Optional)

**For Mailpit (default)**: No changes needed!

**For Gmail SMTP**:
```yaml
spring:
  mail:
    host: smtp.gmail.com
    port: 587
    username: your-email@gmail.com
    password: your-app-password  # Generate App Password in Google Account settings
    properties:
      mail:
        smtp:
          auth: true
          starttls:
            enable: true
```

### 3. Build & Run

Using Maven Wrapper:
```bash
cd e:\NguyenVanTien_2280603200\Backend\demo
./mvnw clean install
./mvnw spring-boot:run
```

Or using installed Maven:
```bash
mvn clean install
mvn spring-boot:run
```

The application will start on **http://localhost:8080**

### 4. Default Credentials

On first startup, the following data is seeded:

**Admin Account:**
- Email: `admin@gmail.com`
- Password: `Admin1234`

**Roles:**
- `ROLE_USER`
- `ROLE_ADMIN`

**Sample Books:** 5 programming books are pre-loaded

## 📡 API Endpoints

### Authentication Endpoints

#### 1. Request OTP
```bash
POST /api/auth/register/request-otp
Content-Type: application/json

{
  "email": "test@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent to your email",
  "cooldownSeconds": 60
}
```

#### 2. Verify OTP
```bash
POST /api/auth/register/verify-otp
Content-Type: application/json

{
  "email": "test@example.com",
  "otp": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP verified successfully"
}
```

#### 3. Set Password (Complete Registration)
```bash
POST /api/auth/register/set-password
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "Test1234",
  "confirmPassword": "Test1234"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Account created successfully"
}
```

#### 4. Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@gmail.com",
  "password": "Admin1234"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "expiresInSeconds": 3600,
  "user": {
    "id": 1,
    "email": "admin@gmail.com",
    "roles": ["ROLE_ADMIN"]
  }
}
```

### Book Endpoints

#### 5. Get All Books (Public, Paginated)
```bash
GET /api/books?page=0&size=10&search=clean&sortBy=title&sortDir=ASC
```

**Response:** Paginated list of books

#### 6. Get Book by ID (Public)
```bash
GET /api/books/1
```

#### 7. Create Book (ADMIN Only)
```bash
POST /api/books
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "title": "Spring in Action",
  "author": "Craig Walls",
  "category": "Programming",
  "price": 49.99,
  "quantity": 10,
  "description": "Comprehensive guide to Spring Framework"
}
```

#### 8. Update Book (ADMIN Only)
```bash
PUT /api/books/1
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "title": "Spring in Action (6th Edition)",
  "author": "Craig Walls",
  "category": "Programming",
  "price": 54.99,
  "quantity": 15,
  "description": "Updated comprehensive guide to Spring Framework"
}
```

#### 9. Delete Book (ADMIN Only)
```bash
DELETE /api/books/1
Authorization: Bearer YOUR_JWT_TOKEN
```

### User Endpoints

#### 10. Get Current User Info
```bash
GET /api/users/me
Authorization: Bearer YOUR_JWT_TOKEN
```

## 🧪 Testing Guide

### Test Flow 1: Complete Registration with OTP

1. **Request OTP:**
```bash
curl -X POST http://localhost:8080/api/auth/register/request-otp \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\"}"
```

2. **Check Mailpit** (http://localhost:8025) for the OTP code

3. **Verify OTP:**
```bash
curl -X POST http://localhost:8080/api/auth/register/verify-otp \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"otp\":\"123456\"}"
```

4. **Set Password:**
```bash
curl -X POST http://localhost:8080/api/auth/register/set-password \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"Test1234\",\"confirmPassword\":\"Test1234\"}"
```

### Test Flow 2: Login & Access Protected Resources

1. **Login:**
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@gmail.com\",\"password\":\"Admin1234\"}"
```

Copy the `accessToken` from response.

2. **Get Current User:**
```bash
curl -X GET http://localhost:8080/api/users/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

3. **Create Book (ADMIN):**
```bash
curl -X POST http://localhost:8080/api/books \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Test Book\",\"author\":\"Test Author\",\"price\":29.99,\"quantity\":5}"
```

### Test Flow 3: WebSocket Notifications

**Using a WebSocket client (e.g., Postman, wscat, or JavaScript):**

1. **Connect to WebSocket:**
   - URL: `ws://localhost:8080/ws`
   - Protocol: SockJS + STOMP

2. **Subscribe to notifications:**
```
SUBSCRIBE
destination:/topic/notifications
```

3. **Trigger a book action via REST API** (create/update/delete as ADMIN)

4. **Receive notification:**
```json
{
  "type": "BOOK_CREATED",
  "bookId": 6,
  "title": "New Book",
  "message": "A new book has been added: New Book",
  "timestamp": "2026-01-31T09:45:00"
}
```

### Test Flow 4: Authorization Rules

**Guest can view books:**
```bash
curl -X GET http://localhost:8080/api/books
```
✅ Should return 200

**Guest cannot create books:**
```bash
curl -X POST http://localhost:8080/api/books \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Test\",\"author\":\"Test\",\"price\":10,\"quantity\":1}"
```
❌ Should return 403 Forbidden

**USER role cannot create books** (register a USER and test)
❌ Should return 403 Forbidden

**ADMIN can create books** (use admin@gmail.com)
✅ Should return 201 Created

## 🗂️ Project Structure

```
src/main/java/com/nguyenvantien/demo/
├── config/
│   ├── DataSeeder.java          # Initial data seeding
│   ├── SecurityConfig.java      # Security & CORS configuration
│   └── WebSocketConfig.java     # WebSocket/STOMP configuration
├── controller/
│   ├── AuthController.java      # Authentication endpoints
│   ├── BookController.java      # Book CRUD endpoints
│   └── UserController.java      # User endpoints
├── dto/
│   ├── ApiResponse.java         # Generic API response wrapper
│   ├── BookCreateRequest.java
│   ├── BookResponse.java
│   ├── BookUpdateRequest.java
│   ├── ErrorResponse.java       # Error response format
│   ├── LoginRequest.java
│   ├── LoginResponse.java
│   ├── NotificationMessage.java # WebSocket message
│   ├── OtpRequestDto.java
│   ├── OtpVerifyDto.java
│   ├── SetPasswordDto.java
│   └── UserResponse.java
├── entity/
│   ├── Book.java                # Book entity with validation
│   ├── OtpVerification.java     # OTP storage entity
│   ├── Role.java                # Role entity
│   ├── RoleName.java            # Role enum
│   └── User.java                # User entity (implements UserDetails)
├── exception/
│   ├── DuplicateResourceException.java
│   ├── GlobalExceptionHandler.java  # Centralized error handling
│   ├── OtpException.java
│   └── ResourceNotFoundException.java
├── repository/
│   ├── BookRepository.java      # With custom search query
│   ├── OtpVerificationRepository.java
│   ├── RoleRepository.java
│   └── UserRepository.java
├── security/
│   ├── JwtAuthenticationFilter.java  # JWT filter
│   └── JwtUtil.java                  # JWT utilities
├── service/
│   ├── AuthService.java         # Registration & login logic
│   ├── BookService.java         # Book CRUD + WebSocket
│   ├── EmailService.java        # Email sending
│   ├── OtpService.java          # OTP lifecycle
│   └── UserService.java         # User management + UserDetailsService
└── DemoApplication.java         # Main application class

src/main/resources/
└── application.yml              # Configuration file
```

## 🔑 Key Implementation Details

### OTP Flow
- **Generation:** 6-digit random numeric code
- **Storage:** MySQL database (`otp_verifications` table)
- **Expiry:** 5 minutes
- **Attempts:** Max 5 failed verifications
- **Cooldown:** 60 seconds between resend requests
- **Email:** HTML template sent via SMTP

### JWT Configuration
- **Algorithm:** HS256
- **Expiration:** 1 hour (3600 seconds)
- **Secret:** Base64-encoded (stored in `application.yml`)
- **Storage:** Stateless (no server-side session)

### Database Auto-Generation
- **JPA ddl-auto:** `update` (automatically creates/updates tables)
- **Tables created:**
  - `books`
  - `users`
  - `roles`
  - `user_roles` (join table)
  - `otp_verifications`

### Security Rules
| Endpoint | Access |
|----------|--------|
| `GET /api/books/**` | Public (permitAll) |
| `POST/PUT/DELETE /api/books/**` | ADMIN only |
| `POST /api/auth/**` | Public (permitAll) |
| `GET /api/users/me` | Authenticated |
| `/ws/**` | Public (for WebSocket) |

## ⚠️ Important Notes

### For Production Use
1. **Change JWT Secret:** Generate a strong, unique secret key
2. **Use Environment Variables:** Externalize sensitive configuration
3. **Enable HTTPS:** Use SSL/TLS certificates
4. **Database Migration:** Switch from `ddl-auto: update` to Flyway/Liquibase
5. **Email Service:** Use production SMTP (SendGrid, Amazon SES, etc.)
6. **Rate Limiting:** Add rate limiting for OTP requests
7. **Logging:** Configure proper logging and monitoring

### CORS Configuration
Currently allows `http://localhost:5173` (React default port). Update in `application.yml` for production:
```yaml
cors:
  allowed-origins: https://your-production-domain.com
```

## 🐛 Troubleshooting

### Issue: OTP email not received
- **Check Mailpit UI:** http://localhost:8025
- **Verify Mailpit is running:** `docker ps`
- **Check application logs** for email send errors

### Issue: "Access Denied" when creating books
- **Solution:** Login with admin account or create ADMIN user
- **Verify JWT token** is included in Authorization header

### Issue: Database connection failed
- **Check MySQL is running** on port 3306
- **Verify database exists:** `CREATE DATABASE library_db;`
- **Check credentials** in `application.yml`

### Issue: JWT token invalid
- **Token may be expired** (1 hour default)
- **Re-login** to get a new token
- **Check Authorization header format:** `Bearer YOUR_TOKEN`

## 📝 License

This project is for educational purposes.

## 👨‍💻 Author

Nguyen Van Tien (NguyenVanTien_2280603200)

---

**Happy Coding! 🚀**
