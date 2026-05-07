# Library Management System - Benedicto College

## Overview
This is a modern, full-stack library management system built with Angular (frontend) and Node.js/Express (backend), designed specifically for Benedicto College. It features a professional UI/UX with separated deployment capabilities, allowing the frontend and backend to be hosted on different servers.

## Key Features

### 1. Multi-User System
- **Students**: Can search books, borrow/reserve books, view borrowing history, pay fines
- **Faculty**: Specialized dashboard for faculty members with similar capabilities
- **Administrators**: Full system management including book cataloging, user management, reports

### 2. Core Library Functions
- Book search and browsing with advanced filtering
- Borrowing and reservation system
- Fine management for overdue books
- Real-time borrowing history tracking
- Book cataloging and inventory management

### 3. User Authentication & Security
- Separate login portals for students, faculty, and administrators
- JWT-based authentication with session validation
- Password reset functionality with OTP verification
- Profile management with profile photo upload

### 4. Real-time Features
- Integrated weather widget for Cebu City (using OpenWeather API)
- Real-time notifications system
- Live chat with AI assistant
- Real-time borrowing history updates

### 5. Responsive Design
- Fully responsive interface that works on desktop and mobile devices
- Dark/light mode toggle
- Modern UI with Tailwind CSS styling

### 6. Deployment Flexibility
- Supports multiple deployment scenarios:
  - Same server deployment (frontend and backend on same server)
  - Separated deployment (frontend and backend on different servers)
  - Docker containerization support
  - Cloud deployment ready (Netlify, Render, etc.)

## Technology Stack

### Frontend
- **Framework**: Angular 20+
- **Styling**: Tailwind CSS
- **State Management**: RxJS Observables
- **HTTP Client**: Angular HttpClient

### Backend
- **Framework**: Node.js with Express
- **Database**: MySQL/MariaDB
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs for password hashing, CORS protection
- **API Documentation**: Self-documenting API endpoints

### Database
- **Engine**: MySQL/MariaDB
- **Connection**: mysql2/promise driver with connection pooling
- **Schema**: Students, Books, Borrowing transactions, Reservations, Admins, Faculty

## System Architecture

```
┌─────────────────┐    HTTP/API     ┌─────────────────┐    Database    ┌─────────────────┐
│   Frontend      │ ──────────────► │   Backend       │ ─────────────► │   MariaDB       │
│   (Angular)     │                 │   (Node.js)     │                │   (MySQL)       │
│   Port: 4200    │                 │   Port: 3000    │                │   Port: 3306    │
└─────────────────┘                 └─────────────────┘                └─────────────────┘
```

## Main Components

### 1. Authentication System
- Student login with StudentID (format: YYYY-NNNNN)
- Faculty login with FacultyID
- Admin login with email
- Session management with JWT tokens
- Password reset with email OTP

### 2. Dashboard Interfaces
- **Student Dashboard**: Book search, borrowing, reservations, fines, profile
- **Faculty Dashboard**: Similar to student but with faculty-specific features
- **Admin Dashboard**: Complete system management including:
  - Book management (add, edit, delete)
  - User management (students, faculty, admins)
  - Borrowing/reservation oversight
  - System reports and analytics
  - Library settings configuration

### 3. Book Management
- Comprehensive book catalog with metadata (title, author, ISBN, category, etc.)
- Availability tracking (Available, Checked Out, Reserved, Maintenance)
- Advanced search and filtering capabilities
- Book reservation system with queue management

### 4. Borrowing System
- Borrow request and approval workflow
- Due date tracking
- Renewal system (limited renewals per book)
- Fine calculation for overdue books
- Borrowing history with pagination

### 5. Notification System
- Real-time notifications for users
- Admin alerts for pending requests
- System announcements
- Reservation status updates

### 6. Reporting & Analytics
- Library usage statistics
- Borrowing trends
- User activity reports
- Financial reports (fines collected)

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - Student login
- `POST /api/v1/adminauth/login` - Admin login
- `POST /api/v1/facultyauth/login` - Faculty login

### Books
- `GET /api/v1/books/get-all-books` - Get all books
- `GET /api/v1/books/get-book/:id` - Get specific book

### Borrowing
- `GET /api/v1/borrowing/student-transactions/:id` - Student borrowing history
- `GET /api/v1/borrowing/student-stats/:id` - Student statistics

### Weather
- `GET /api/v1/weather` - Current weather
- `GET /api/v1/weather/forecast` - Weather forecast

### User Management
- `GET /api/v1/auth/get-student/:id` - Get student details
- `PUT /api/v1/auth/update-student/:id` - Update student profile

## Configuration & Environment

### Backend Environment (.env)
- Database connection settings (host, user, password, database)
- Server configuration (port, environment)
- CORS settings for allowed origins
- API keys (OpenWeather, email service)
- Security settings (JWT secret, session secret)

### Frontend Environment
- Development and production configurations
- API endpoint URLs
- Feature flags for different environments

## Deployment Options

1. **Development Mode**: Both frontend and backend on localhost
2. **Separated Mode**: Frontend and backend on different servers/ports
3. **Docker Deployment**: Containerized deployment with docker-compose
4. **Cloud Deployment**: Ready for platforms like Netlify, Render, etc.

## Key Files & Directories

- `src/` - Angular frontend application
- `src/backend-api/` - Node.js backend API
- `src/app/` - Main Angular application components
- `src/app/services/` - API and utility services
- `backend-api/routes/` - API route handlers
- `backend-api/config/` - Database and server configuration
- `backend-api/middleware/` - Security and validation middleware

This system provides a complete solution for managing a college library with modern web technologies, responsive design, and robust feature set tailored for educational institutions.