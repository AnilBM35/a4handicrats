# A4 Handicraft

### An e-commerce platform for premium handcrafted products in Nepal, featuring traditional handicrafts, modern design, and seamless shopping experience.

## Overview

A4 Handicraft is a comprehensive e-commerce platform that brings together traditional Nepalese craftsmanship with modern technology. It combines a robust **Spring Boot** backend with a responsive **React.js** frontend to deliver a seamless shopping experience for premium handcrafted products. The platform features product management, order processing, delivery tracking, user engagement through comments and favorites, and integrated payment solutions.

## Key Features

A4 Handicraft provides a complete e-commerce solution with the following features:

* **Security & Authentication:** Implements JWT tokens for secure API access, OTP verification for user trust, and role-based access control (User, Admin, Delivery) to manage permissions.

* **Product Management:** Admin can add, edit, and delete products with multiple images, size variants (S, M, L), stock management, and category organization.

* **Shopping Experience:** Users can browse products by category, view detailed product pages, add to cart, manage favorites/wishlist, and leave comments/reviews.

* **Order Management:** Complete order lifecycle from placement to delivery, with status tracking, notifications, and email confirmations.

* **Payment Integration:** Supports Cash on Delivery (COD) and eSewa payment gateway integration.

* **Delivery Dashboard:** Real-time delivery tracking with GPS location, route mapping, and order status management for delivery personnel.

* **Admin Dashboard:** Comprehensive admin panel for managing products, orders, users, comments, contact messages, and promotional offers.

* **User Engagement:** Comment system with replies and likes, favorites/wishlist, user profiles with image uploads, and real-time notifications.

* **Responsive Design:** Mobile-first design that works seamlessly across all devices.

## Tech Stack

### Backend

* **Framework:** Spring Boot 3.x
* **Build Tool:** Maven
* **Database:** MySQL 5.5.5+
* **Security:** JWT, OTP Verification
* **API:** RESTful with Spring MVC
* **Payment:** eSewa (sandbox for development)
* **Email:** SMTP (Gmail)

### Frontend

* **Framework:** React.js with Vite
* **Styling:** Tailwind CSS
* **State Management:** React Context API
* **Routing:** React Router DOM
* **Mapping:** Leaflet.js (for delivery tracking)
* **API Integration:** Fetch API with custom service
* **Notifications:** React Toastify

## Getting Started

### Prerequisites

* **Backend:** Java 17+, Maven, MySQL 5.5.5+
* **Frontend:** Node.js 18+, npm or yarn
* **Database:** XAMPP (for MySQL) or standalone MySQL

### Installation

#### Backend

1. Clone the repository:

   ```bash
   git clone https://github.com/AnilBM35/a4handicraft.git
   cd a4handicraft/backend
   ```

2. Configure the database:

   * Update `application.properties` in `backend/src/main/resources/` with your MySQL details:
   
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/a4handicraft?createDatabaseIfNotExist=true
   spring.datasource.username=root
   spring.datasource.password=your_password
   ```

   * Configure email settings for OTP and notifications:
   
   ```properties
   spring.mail.username=your_email@gmail.com
   spring.mail.password=your_app_password
   ```

3. Start the server:

   ```bash
   ./mvnw spring-boot:run
   ```

   The backend will run on `http://localhost:8080`

#### Frontend

1. Navigate to the frontend directory:

   ```bash
   cd a4handicraft/frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

   The frontend will run on `http://localhost:3000`

## Environment Variables

### Backend

Create `application.properties` in `backend/src/main/resources/`:

```properties
spring.application.name=a4handicraft
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.datasource.url=jdbc:mysql://localhost:3306/a4handicraft?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=${MAIL_USERNAME}
spring.mail.password=${MAIL_PASSWORD}
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true

jwt.secret=${JWT_SECRET}
jwt.expiration=${JWT_EXPIRATION}

spring.servlet.multipart.enabled=true
spring.servlet.multipart.max-file-size=50MB
spring.servlet.multipart.max-request-size=50MB
```

### Frontend

The frontend uses environment variables if needed. API endpoints are configured in `apiService.js`.

## Default Test Accounts

```
Admin:
  Email: admin@a4handicraft.com
  Password: admin123

Delivery:
  Email: driver@a4handicraft.com
  Password: driver123
```

## Project Structure

```
a4handicraft/
├── backend/
│   ├── src/main/java/com/example/demo/
│   │   ├── model/          # Entity classes
│   │   ├── repository/     # Data access layer
│   │   ├── service/        # Business logic
│   │   ├── restcontroller/ # REST API endpoints
│   │   └── dto/            # Data transfer objects
│   └── src/main/resources/
│       └── application.properties
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React Context providers
│   │   ├── api/            # API service
│   │   └── services/       # Utility services
│   └── public/
└── README.md
```

## Key API Endpoints

### Authentication
* `POST /api/register` - User registration with OTP
* `POST /api/verify-otp` - OTP verification
* `POST /api/login` - User login
* `POST /api/forgot-password` - Password reset request
* `POST /api/reset-password` - Password reset

### Products
* `GET /api/food/list` - Get all products
* `GET /api/food/{id}` - Get product by ID
* `POST /api/food/add` - Add new product (Admin)
* `PUT /api/food/{id}` - Update product (Admin)
* `DELETE /api/food/{id}` - Delete product (Admin)

### Orders
* `POST /api/orders/place` - Place new order
* `GET /api/orders/user/{userId}` - Get user orders
* `GET /api/orders/chef/{userId}` - Get admin orders
* `PUT /api/orders/{id}/status` - Update order status
* `PUT /api/orders/{id}/delivery-status` - Update delivery status

### Cart
* `GET /api/cart?userId={id}` - Get user cart
* `POST /api/cart?userId={id}&foodId={id}&quantity={qty}&size={size}` - Add to cart
* `DELETE /api/cart/{cartItemId}` - Remove from cart
* `PUT /api/cart/{cartItemId}/increase` - Increase quantity
* `PUT /api/cart/{cartItemId}/decrease` - Decrease quantity

### Comments
* `GET /api/comments/product/{productId}` - Get product comments
* `POST /api/comments` - Add comment
* `POST /api/comments/{id}/reply` - Reply to comment
* `PUT /api/comments/{id}/like` - Like/unlike comment
* `DELETE /api/comments/{id}` - Delete comment

## Features in Detail

### User Features
- Browse products by category (Silk, Hemp, Cotton, Mixed Materials)
- View detailed product pages with image carousel
- Add products to cart with size selection
- Manage favorites/wishlist
- Place orders with COD or eSewa payment
- Track order status
- Comment and review products
- Update profile with picture upload
- Receive email notifications for order updates

### Admin Features
- Manage products (add, edit, delete)
- Upload multiple product images
- Set product sizes and stock levels
- Manage orders and update status
- Assign orders to delivery personnel
- View and manage all users
- Moderate comments
- View contact form messages
- Create promotional offers

### Delivery Features
- View ready orders for pickup
- Track delivery location with GPS
- Navigate to delivery address
- Mark orders as picked up
- Mark orders as delivered
- Collect COD payments
- View delivery history

## Testing

Comprehensive testing documentation is available:
- `TESTING_DOCUMENTATION.md` - Detailed test cases
- `QUICK_TEST_CHECKLIST.md` - Quick test reference
- `TEST_DATA.md` - Test data and scenarios

## Contributing

We welcome contributions! To contribute:

1. Fork the repository
2. Create a new branch: `git checkout -b feature-branch`
3. Make your changes and commit them: `git commit -m 'Add new feature'`
4. Push to the branch: `git push origin feature-branch`
5. Open a pull request

Please ensure your code adheres to the project's coding standards and includes relevant documentation.

## License

This project is licensed under the MIT License.

## Contact

For questions or feedback, please reach out via **GitHub Issues**.

Built with ❤️ for preserving and promoting Nepalese handicraft traditions.
