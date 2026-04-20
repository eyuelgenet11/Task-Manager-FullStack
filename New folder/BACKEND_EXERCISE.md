# Backend Development Exercise: Task Management API

## Overview

Build a complete **Task Management REST API** using **Express.js** and **PostgreSQL** with **JWT authentication** and **Role-Based Access Control (RBAC)**.

---

## Learning Objectives

- Build RESTful API endpoints
- Implement JWT-based authentication
- Apply role-based authorization (admin vs user)
- Perform CRUD operations with PostgreSQL
- Handle errors properly
- Write integration tests

---

## Project Structure

```
backend/
├── app.js                 # Main Express application
├── package.json           # Dependencies and scripts
├── .env                   # Environment variables
├── db/
│   ├── pool.js            # PostgreSQL connection pool
│   └── schema.sql         # Database schema
├── controllers/
│   ├── authController.js  # Authentication logic
│   └── taskController.js  # Task CRUD logic
├── models/
│   ├── userModel.js       # User database operations
│   └── taskModel.js       # Task database operations
├── routes/
│   ├── authRoutes.js      # Auth API routes
│   └── taskRoutes.js      # Task API routes
├── middlewares/
│   ├── authMiddleware.js  # JWT verification
│   ├── roleMiddleware.js  # Role authorization
│   └── errorMiddleware.js # Error handling
└── tests/
    └── integration/
        └── api.test.js    # Integration tests
```

---

## Database Schema

### Users Table

```sql
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(10) NOT NULL CHECK (role IN ('admin', 'user')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### Tasks Table

```sql
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);
```

---

## API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint           | Description           | Access     | Auth Required |
| ------ | ------------------ | --------------------- | ---------- | ------------- |
| POST   | `/register`        | Register new user     | Public     | No            |
| POST   | `/login`           | Login user            | Public     | No            |
| GET    | `/users`           | Get all users         | Admin only | Yes           |
| PUT    | `/promote/:userId` | Promote user to admin | Admin only | Yes           |

### Task Routes (`/api/tasks`)

| Method | Endpoint | Description                           | Access        | Auth Required |
| ------ | -------- | ------------------------------------- | ------------- | ------------- |
| GET    | `/`      | Get all tasks (paginated, searchable) | Authenticated | Yes           |
| POST   | `/`      | Create a new task                     | Authenticated | Yes           |
| PUT    | `/:id`   | Update a task                         | Owner/Admin   | Yes           |
| DELETE | `/:id`   | Delete a task                         | Owner/Admin   | Yes           |

### Query Parameters for GET /api/tasks

| Parameter | Type   | Description                                      | Example            |
| --------- | ------ | ------------------------------------------------ | ------------------ |
| `page`    | number | Page number (default: 1)                         | `?page=2`          |
| `limit`   | number | Items per page (default: 10)                     | `?limit=20`        |
| `status`  | string | Filter by status (`pending` or `completed`)      | `?status=pending`  |
| `search`  | string | Search tasks by title (case-insensitive partial) | `?search=homework` |

All parameters can be combined:

- `GET /api/tasks?page=1&limit=10` - Paginated results
- `GET /api/tasks?status=completed` - Filter by status
- `GET /api/tasks?search=task` - Search by title
- `GET /api/tasks?search=home&status=pending&page=1&limit=5` - Combined

---

## Requirements

### 1. Environment Setup

Create a `.env` file with the following:

```
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=task_manager_db
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1h
PORT=5000
```

### 2. Database Setup

Create a PostgreSQL database named `task_manager_db` and run the schema:

```sql
psql -U postgres -d task_manager_db -f db/schema.sql
```

### 3. Authentication Implementation

- **Register**: Accept `username`, `password`, `role` (admin/user). Hash password with bcrypt before storing.
- **Login**: Accept `username`, `password`. Return JWT token on success.
- **JWT**: Include `id`, `username`, `role` in token payload.

### 4. Authorization Rules

- **Admin**: Can view all tasks, update/delete any task, view all users, promote users
- **User**: Can only view/create/update/delete their own tasks

### 4.1 Authorization Implementation Details

**In Task Controller:**

- For `GET /api/tasks`: If user is admin, return all tasks. If user is regular, filter by `user_id = req.user.id`
- For `PUT /api/tasks/:id`: Check if user is admin OR task's `user_id` matches `req.user.id`
- For `DELETE /api/tasks/:id`: Check if user is admin OR task's `user_id` matches `req.user.id`

**In Auth Controller:**

- For `GET /api/auth/users`: Only allow admin role
- For `PUT /api/auth/promote/:userId`: Only allow admin role

### 5. Task Features

- **Pagination**: Support `?page=1&limit=10` query parameters
- **Filtering**: Support `?status=pending` or `?status=completed`
- **Search**: Support `?search=keyword` to search tasks by title (case-insensitive, partial match)
- **Fields**: `title` (required), `description` (optional), `status` (default: pending)

### 6. Search Implementation (Database-Level)

The search should be implemented at the database level for efficiency. Use SQL `LIKE` clause:

```sql
SELECT * FROM tasks WHERE LOWER(title) LIKE LOWER('%keyword%')
```

This filters results in the database before returning them, which is more efficient than filtering in application code.

### 6. Error Handling

Return proper HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request (missing fields, invalid role)
- `401` - Unauthorized (missing token, invalid token, user not found)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (user or task not found)
- `409` - Conflict (username already exists)
- `500` - Internal Server Error

**Error Response Format:**

```json
{
  "message": "Error description here"
}
```

### 7. Important Implementation Notes

1. **Password Hashing**: Use bcryptjs with 10 salt rounds
2. **JWT Secret**: Use environment variable `JWT_SECRET` with fallback
3. **UUID Generation**: Use `uuid` package for generating IDs
4. **Database Field Names**: PostgreSQL returns snake_case (`user_id`, `created_at`, `updated_at`)
5. **Authorization**: Always check user role at both middleware and controller level
6. **Search Efficiency**: Implement search at database level, not application level

---

## Implementation Steps

### Step 1: Setup Project

```bash
npm init -y
npm install express pg bcryptjs jsonwebtoken uuid dotenv cors
npm install --save-dev jest supertest nodemon
```

### Step 2: Database Connection (`db/pool.js`)

- Create PostgreSQL connection pool using `pg` library
- Load config from environment variables

### Step 3: Database Schema (`db/schema.sql`)

- Write SQL to create users and tasks tables

### Step 4: User Model (`models/userModel.js`)

Implement:

- `getAllUsers()` - Get all users ordered by created_at DESC
- `findUserByUsername(username)` - Find user by username (returns first match or null)
- `findUserById(id)` - Find user by ID (returns first match or null)
- `createUser(userData)` - Create new user, return the created user
- `updateUserRole(userId, role)` - Update user role, return updated user or null

**Important**: Use `RETURNING *` in INSERT/UPDATE queries to get the created/updated row.

### Step 5: Task Model (`models/taskModel.js`)

Implement:

- `getAllTasks(search, status)` - Get all tasks with optional search and status filters
- `findTaskById(id)` - Find task by ID
- `createTask(taskData)` - Create new task
- `updateTask(taskId, updates)` - Update task
- `deleteTask(taskId)` - Delete task

**Important**: The `getAllTasks` function must accept `search` and `status` parameters and filter at the database level using SQL. Example:

```javascript
async function getAllTasks(search = null, status = null) {
  let query = "SELECT * FROM tasks WHERE 1=1";
  const values = [];
  let idx = 1;

  if (search) {
    query += ` AND LOWER(title) LIKE $${idx}`;
    values.push(`%${search.toLowerCase()}%`);
    idx++;
  }

  if (status) {
    query += ` AND status = $${idx}`;
    values.push(status);
    idx++;
  }

  query += " ORDER BY created_at DESC";
  const { rows } = await pool.query(query, values);
  return rows;
}
```

### Step 6: Auth Controller (`controllers/authController.js`)

Implement:

- `register(req, res, next)` - Register new user
  - Validate: username, password, role (admin/user) are required
  - Check if username already exists (return 409)
  - Hash password with bcrypt (10 rounds)
  - Create user with UUID id and current timestamp
  - Return 201 with user object (exclude password)

- `login(req, res, next)` - Login user
  - Validate: username, password are required
  - Find user by username
  - Compare password with bcrypt.compare()
  - Generate JWT token with id, username, role
  - Return 200 with token and user object

- `getAllUsers(req, res, next)` - Get all users (admin only)
  - Call model to get all users
  - Map to exclude password field
  - Return 200 with users array

- `promoteUser(req, res, next)` - Promote user to admin (admin only)
  - Get userId from params
  - Find user by ID (return 404 if not found)
  - Update role to "admin"
  - Return 200 with updated user object

### Step 7: Task Controller (`controllers/taskController.js`)

Implement:

- `getTasks(req, res, next)` - Get tasks with pagination, filtering by status, and search by title
- `createTaskHandler(req, res, next)` - Create new task (assigns user_id from authenticated user)
- `updateTaskHandler(req, res, next)` - Update task (only owner or admin can update)
- `deleteTaskHandler(req, res, next)` - Delete task (only owner or admin can delete)

**Important**: The `getTasks` function must:

1. Accept `page`, `limit`, `status`, and `search` query parameters
2. Pass `search` and `status` to the model for database-level filtering
3. Filter by `user_id` at application level for non-admin users (authorization)
4. Return paginated results with pagination metadata

Example query parameters:

- `GET /api/tasks?page=1&limit=10` - First 10 tasks
- `GET /api/tasks?status=pending` - All pending tasks
- `GET /api/tasks?search=home` - Tasks with "home" in title
- `GET /api/tasks?search=home&status=completed&page=2&limit=5` - Combined filters

### Step 8: Middlewares

- `authMiddleware.js` - Verify JWT token and attach user to request
  - Extract token from `Authorization: Bearer <token>` header
  - Verify token using JWT_SECRET
  - Fetch user from database by ID
  - Attach user object to `req.user` (id, username, role)
- `roleMiddleware.js` - Check user role for authorization
  - Accept role name as parameter (e.g., "admin")
  - Check if `req.user.role` matches the required role
  - Return 401 if no user, 403 if role doesn't match

- `errorMiddleware.js` - Global error handler
  - Accept (err, req, res, next) parameters
  - Log error for debugging
  - Return 500 with error message

### Step 9: Routes

- `authRoutes.js` - Map endpoints to controller functions
  - POST `/register` - Public (no middleware)
  - POST `/login` - Public (no middleware)
  - GET `/users` - Protected by authMiddleware + roleMiddleware("admin")
  - PUT `/promote/:userId` - Protected by authMiddleware + roleMiddleware("admin")

- `taskRoutes.js` - Map endpoints to controller functions
  - All routes protected by authMiddleware (use router.use(authMiddleware))
  - GET `/` - getTasks
  - POST `/` - createTaskHandler
  - PUT `/:id` - updateTaskHandler
  - DELETE `/:id` - deleteTaskHandler

### Step 10: Main App (`app.js`)

- Setup Express, CORS, JSON parsing
- Mount routes
- Error handling

### Step 11: Tests (`tests/integration/api.test.js`)

Write tests for:

- User registration (201 on success, 400 on missing fields, 409 on duplicate username)
- User login (200 with token on success, 401 on invalid credentials)
- Get all users (200 for admin, 401 for unauthenticated)
- Promote user (200 for admin, 403 for non-admin)
- Task creation (201 on success, 401 without token)
- Task retrieval with pagination (200 with pagination metadata)
- Task retrieval with status filter
- Task retrieval with search
- Task update (200 on success, 403 when trying to update another user's task)
- Task deletion (200 on success, 403 when trying to delete another user's task)
- Authorization (admin can access all tasks, user can only access own tasks)

**Important Test Notes:**

- Tests must use PostgreSQL database (not file-based storage)
- Clean up test data in `beforeAll` and `afterAll`
- Use unique usernames (e.g., with UUID suffix) to avoid conflicts
- Use `pool.query()` to interact with database in tests

---

## Expected API Responses

### POST /api/auth/register

**Request:**

```json
{
  "username": "john",
  "password": "password123",
  "role": "user"
}
```

**Response (201):**

```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "username": "john",
    "role": "user"
  }
}
```

### POST /api/auth/login

**Request:**

```json
{
  "username": "john",
  "password": "password123"
}
```

**Response (200):**

```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "username": "john",
    "role": "user"
  }
}
```

### GET /api/tasks?page=1&limit=5

**Response (200):**

```json
{
  "tasks": [
    {
      "id": "uuid",
      "title": "Task 1",
      "description": "Description",
      "status": "pending",
      "user_id": "uuid",
      "created_at": "2026-01-01T00:00:00.000Z",
      "updated_at": "2026-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 5,
    "totalItems": 10,
    "totalPages": 2,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### GET /api/auth/users (Admin only)

**Response (200):**

```json
{
  "message": "Users retrieved successfully",
  "users": [
    {
      "id": "uuid",
      "username": "john",
      "role": "user",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "uuid",
      "username": "admin",
      "role": "admin",
      "createdAt": "2026-01-01T00:00:00.000Z"
    }
  ]
}
```

### PUT /api/auth/promote/:userId (Admin only)

**Response (200):**

```json
{
  "message": "User promoted to admin",
  "user": {
    "id": "uuid",
    "username": "john",
    "role": "admin"
  }
}
```

---

## Testing Your API

### Using Postman

Test all endpoints using postman/thunder client. collection must include:

- Register User
- Login User
- Get All Users (Admin)
- Promote User to Admin (Admin)
- Get All Tasks (with pagination, status filter, search)
- Create Task
- Update Task
- Delete Task

### Using Command Line

Run the server:

```bash
npm start
```

Run tests:

```bash
npm test
```

## Notes

- Use **bcryptjs** for password hashing (salt rounds: 10)
- Use **jsonwebtoken** for JWT (expires in 1 hour)
- Use **uuid** for generating unique IDs
- All timestamps should be in ISO format
- Passwords must be hashed before storing in database
- Admin users can access all tasks; regular users can only access their own tasks
- PostgreSQL returns column names in snake_case (user_id, created_at, updated_at)
- Search must be implemented at database level using SQL LIKE for efficiency
- All endpoints that require authentication must include `Authorization: Bearer <token>` header
