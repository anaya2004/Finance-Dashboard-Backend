API DOCUMENTATION

Base URL:
http://localhost:5000/api/v1


==========================
AUTHENTICATION
==========================

POST /auth/register
Body: { username, email, password, role? }
Access: Public

POST /auth/login
Body: { email, password }
Access: Public

GET /auth/me
Access: Protected

PUT /auth/me
Body: { username?, email? }
Access: Protected

PUT /auth/me/password
Body: { currentPassword, newPassword }
Access: Protected


Login Response:
{
  "success": true,
  "data": {
    "user": {
      "_id": "...",
      "username": "...",
      "email": "...",
      "role": "...",
      "isActive": true
    },
    "token": "jwt_token_here"
  }
}


==========================
USERS (ADMIN ONLY)
==========================

GET /users
Description: List users (query: page, limit, role, search)

GET /users/:id
Description: Get single user

POST /users
Body: { username, email, password, role?, isActive? }
Description: Create user

PUT /users/:id
Body: { username?, email?, role?, isActive? }
Description: Update user

DELETE /users/:id
Description: Delete user

PATCH /users/:id/toggle-status
Description: Activate/deactivate user


==========================
FINANCIAL RECORDS
==========================

GET /records
Access: Viewer+

GET /records/:id
Access: Viewer+

POST /records
Body: { amount, type, category, date?, description? }
Access: Admin

PUT /records/:id
Body: { amount?, type?, category?, date?, description? }
Access: Admin

DELETE /records/:id?permanent=true
Access: Admin

GET /records/deleted
Access: Admin

PATCH /records/:id/restore
Access: Admin


Query Filters for GET /records:

type → income / expense
category → filter by category
startDate, endDate → date range
minAmount, maxAmount → amount range
search → search in category/description
sortBy, sortOrder → sorting
page, limit → pagination


==========================
DASHBOARD
==========================

GET /dashboard
Access: Viewer+

GET /dashboard/summary
Query Params: startDate, endDate
Access: Viewer+

GET /dashboard/categories
Query Params: type, startDate, endDate
Access: Viewer+

GET /dashboard/recent
Query Params: limit
Access: Viewer+

GET /dashboard/monthly-trends
Query Params: year
Access: Analyst+

GET /dashboard/weekly-trends
Query Params: weeks
Access: Analyst+


Dashboard Response:
{
  "success": true,
  "data": {
    "summary": {
      "totalIncome": 0,
      "totalExpenses": 0,
      "netBalance": 0,
      "savingsRate": 0
    },
    "categoryTotals": [
      { "category": "...", "type": "...", "total": 0 }
    ],
    "recentActivity": [],
    "monthlyTrends": [
      { "month": "...", "income": 0, "expenses": 0 }
    ]
  }
}


==========================
ROLES & PERMISSIONS
==========================

Viewer → View dashboard, records
Analyst → Viewer + Analytics (trends)
Admin → Full access (CRUD records, manage users)


==========================
HEADERS
==========================

Authorization: Bearer <token>
Content-Type: application/json