# Finance Dashboard Backend

A comprehensive backend system for a finance dashboard with role-based access control, financial records management, and analytics APIs.

## Features

- **User Management**: Create, update, delete users with role assignment
- **Role-Based Access Control**: Three roles (Viewer, Analyst, Admin) with granular permissions
- **Financial Records**: Full CRUD operations with filtering, pagination, and soft delete
- **Dashboard Analytics**: Summary statistics, category totals, trends, and recent activity
- **Authentication**: JWT-based authentication with password hashing
- **Validation**: Comprehensive input validation with express-validator
- **Error Handling**: Centralized error handling with meaningful messages

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB Atlas
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator
- **Password Hashing**: bcryptjs

## Project Structure

```
src/
├── config/
│   └── database.js          # MongoDB connection
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── userController.js    # User management
│   ├── recordController.js  # Financial records CRUD
│   └── dashboardController.js # Analytics & summaries
├── middleware/
│   ├── auth.js              # Authentication & authorization
│   ├── validate.js          # Validation middleware
│   └── errorHandler.js      # Error handling
├── models/
│   ├── User.js              # User schema with roles
│   └── FinancialRecord.js   # Financial record schema
├── routes/
│   ├── auth.routes.js       # Auth endpoints
│   ├── user.routes.js       # User endpoints
│   ├── record.routes.js     # Record endpoints
│   └── dashboard.routes.js  # Dashboard endpoints
└── server.js                # Application entry point
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account (or local MongoDB)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd Ananya_Finance_system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Copy `.env.example` to `.env` and update the values:
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/finance_dashboard
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   JWT_EXPIRE=7d
   NODE_ENV=development
   ```

4. **Start the server**
   ```bash
   npm run dev
   ```
   
   For production:
   ```bash
   npm start
   ```

## API Documentation

### Base URL
```
http://localhost:5000/api/v1
```

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/auth/register` | Register new user | Public |
| POST | `/auth/login` | Login user | Public |
| GET | `/auth/me` | Get current user | Protected |
| PUT | `/auth/me` | Update profile | Protected |
| PUT | `/auth/me/password` | Update password | Protected |

**Register User**
```json
POST /auth/register
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "role": "viewer"  // optional: viewer, analyst, admin
}
```

**Login**
```json
POST /auth/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

### User Management Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/users` | Get all users (paginated) | Admin only |
| GET | `/users/:id` | Get single user | Admin only |
| POST | `/users` | Create user | Admin only |
| PUT | `/users/:id` | Update user | Admin only |
| DELETE | `/users/:id` | Delete user | Admin only |
| PATCH | `/users/:id/toggle-status` | Activate/deactivate user | Admin only |

**Query Parameters for GET /users**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `role`: Filter by role (viewer, analyst, admin)
- `isActive`: Filter by status (true/false)
- `search`: Search in username/email

### Financial Records Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/records` | Get all records (filtered) | Viewer+ |
| GET | `/records/:id` | Get single record | Viewer+ |
| POST | `/records` | Create record | Admin only |
| PUT | `/records/:id` | Update record | Admin only |
| DELETE | `/records/:id` | Soft delete record | Admin only |
| GET | `/records/deleted` | Get deleted records | Admin only |
| PATCH | `/records/:id/restore` | Restore deleted record | Admin only |

**Query Parameters for GET /records**
- `page`: Page number
- `limit`: Items per page
- `type`: Filter by type (income/expense)
- `category`: Filter by category
- `startDate`: Filter from date (ISO 8601)
- `endDate`: Filter to date (ISO 8601)
- `minAmount`: Minimum amount
- `maxAmount`: Maximum amount
- `search`: Search in category/description
- `sortBy`: Sort field (date, amount, category)
- `sortOrder`: Sort direction (asc/desc)

**Create Record**
```json
POST /records
{
  "amount": 1500.00,
  "type": "income",
  "category": "Salary",
  "date": "2024-01-15",
  "description": "Monthly salary"
}
```

### Dashboard Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/dashboard` | Complete dashboard data | Viewer+ |
| GET | `/dashboard/summary` | Income/expense summary | Viewer+ |
| GET | `/dashboard/categories` | Category-wise totals | Viewer+ |
| GET | `/dashboard/recent` | Recent activity | Viewer+ |
| GET | `/dashboard/monthly-trends` | Monthly trends | Analyst+ |
| GET | `/dashboard/weekly-trends` | Weekly trends | Analyst+ |

**Query Parameters**
- `startDate` / `endDate`: Date range for summary and categories
- `type`: Filter by type for categories
- `year`: Year for monthly trends
- `weeks`: Number of weeks for weekly trends
- `limit`: Number of recent activities

## Role Permissions

| Permission | Viewer | Analyst | Admin |
|------------|--------|---------|-------|
| read:dashboard | ✓ | ✓ | ✓ |
| read:records | ✓ | ✓ | ✓ |
| read:analytics | ✗ | ✓ | ✓ |
| create:records | ✗ | ✗ | ✓ |
| update:records | ✗ | ✗ | ✓ |
| delete:records | ✗ | ✗ | ✓ |
| manage:users | ✗ | ✗ | ✓ |

## Response Format

All responses follow a consistent format:

**Success Response**
```json
{
  "success": true,
  "data": { ... },
  "pagination": { ... }  // for paginated endpoints
}
```

**Error Response**
```json
{
  "success": false,
  "message": "Error description",
  "errors": [...]  // for validation errors
}
```

## Assumptions & Design Decisions

1. **Soft Delete**: Records are soft-deleted by default, with option for permanent deletion
2. **Pagination**: Default limit of 10 items per page for list endpoints
3. **Date Filtering**: Supports ISO 8601 date format
4. **JWT Expiry**: Default 7 days, configurable via environment
5. **Password Security**: bcrypt with 10 salt rounds
6. **Query Exclusion**: Soft-deleted records excluded from default queries via middleware

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| MONGODB_URI | MongoDB connection string | Required |
| JWT_SECRET | Secret for JWT signing | Required |
| JWT_EXPIRE | Token expiration time | 7d |
| NODE_ENV | Environment | development |

## Testing the API

1. Register an admin user
2. Login to get JWT token
3. Include token in Authorization header: `Bearer <token>`
4. Access protected endpoints based on role

## License

ISC
