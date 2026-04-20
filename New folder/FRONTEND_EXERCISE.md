# Frontend Exercise: Task Manager Application

## Overview

Build a complete Task Manager frontend application with authentication, role-based access control, and full CRUD operations for tasks and users. This exercise tests your understanding of React, Redux Toolkit, TypeScript, and React Router.

---

## Exercise Requirements

### Tech Stack (Mandatory)

- **React** - UI Framework
- **Redux Toolkit** - State Management
- **React Router v6** - Navigation
- **TypeScript** - Type Safety
- **Vite** - Build Tool
- **Tailwind CSS** - Styling

### API Base URL

```
http://localhost:5000/api
```

---

## Part 1: Project Setup

### 1.1 Project Structure

Create the following folder structure:

```
src/
├── app/
│   └── store.ts
├── components/
│   ├── AppLayout.tsx
│   ├── Login.tsx
│   ├── ManageRoles.tsx
│   ├── Navigation.tsx
│   ├── Pagination.tsx
│   ├── ProtectedRoute.tsx
│   ├── RegisterUser.tsx
│   ├── TaskFilter.tsx
│   ├── TaskForm.tsx
│   ├── TaskItem.tsx
│   ├── TaskList.tsx
│   └── TaskListLoading.tsx
├── features/
│   ├── auth/
│   │   ├── authSlice.ts
│   │   ├── authThunk.ts
│   │   └── authTypes.ts
│   └── tasks/
│       ├── taskSlice.ts
│       ├── taskThunk.ts
│       └── taskTypes.ts
├── hooks/
│   └── useTaskForm.ts
├── App.tsx
├── main.tsx
└── index.css
```

---

## Part 2: Authentication System

### 2.1 Auth Types (authTypes.ts)

Define the following interfaces:

```typescript
type UserRole = "user" | "admin";

interface User {
  id: string;
  username: string;
  role: UserRole;
  createdAt?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  users: User[]; // For admin to view all users
}
```

### 2.2 Auth Thunks (authThunk.ts)

Implement the following async thunks:

1. **login** - `POST /api/auth/login`
   - Accept `{ username, password }`
   - On success: store token and user in localStorage
   - Return `{ user, token }`

2. **register** - `POST /api/auth/register`
   - Accept `{ username, password, role }`
   - **IMPORTANT**: Do NOT auto-login after registration
   - Return `{ success: true }` only

3. **logout** - Clear localStorage and reset state

4. **loadUserFromStorage** - Check localStorage on app load
   - If token and user exist, restore authentication state

5. **promoteUser** - `PUT /api/auth/promote/:userId`
   - Requires admin token
   - Update user role to "admin"

6. **fetchUsers** - `GET /api/auth/users`
   - Requires admin token
   - Return array of all users

### 2.3 Auth Slice (authSlice.ts)

- Define initial state with all AuthState properties
- Implement reducers: `clearError`
- Handle all auth thunks in extraReducers:
  - login.pending/fulfilled/rejected
  - register.pending/fulfilled/rejected
  - logout.fulfilled
  - loadUserFromStorage.pending/fulfilled/rejected
  - promoteUser.fulfilled (update user in state)
  - fetchUsers.fulfilled (store users array)

### 2.4 Login Component (Login.tsx)

Create a login form with:

- Username input field (required)
- Password input field (required)
- Submit button with loading state
- Error display area
- Redirect to dashboard if already authenticated

---

## Part 3: Task Management

### 3.1 Task Types (taskTypes.ts)

Define:

```typescript
type TaskFilter = "all" | "completed" | "active";
type TaskStatus = "pending" | "completed";

interface Task {
  id: number | string;
  title: string;
  description?: string;
  status: TaskStatus;
  userId?: number | string;
  createdAt?: string;
  updatedAt?: string;
}

interface Pagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}
```

### 3.2 Task Slice (taskSlice.ts)

Define TaskState interface:

```typescript
interface TaskState {
  tasks: Task[];
  loading: boolean;
  filter: TaskFilter;
  statusFilter: string;
  search: string;
  error: string | null;
  pagination: Pagination;
}
```

Implement reducers:

- `setFilter` - Update filter type
- `setStatusFilter` - Update status filter and reset to page 1
- `setSearch` - Update search term and reset to page 1
- `clearError` - Clear error message

### 3.3 Task Thunks (taskThunk.ts)

Implement with Authorization header (Bearer token):

1. **fetchTasks** - `GET /api/tasks?page={page}&limit=10&status={status}&search={search}`
   - Support pagination, status filter, and search
   - Handle 401 response: auto-logout user

2. **createTask** - `POST /api/tasks`
   - Accept `{ title, description? }`
   - Handle 401: auto-logout

3. **updateTask** - `PUT /api/tasks/:id`
   - Accept `{ id, title?, description?, status? }`
   - Handle 401: auto-logout

4. **deleteTaskAsync** - `DELETE /api/tasks/:id`
   - Accept task id
   - Handle 401: auto-logout

5. **toggleTaskAsync** - Toggle task status between pending/completed

### 3.4 Task Form Hook (useTaskForm.ts)

Create a custom hook with:

- `title` state and setter
- `description` state and setter
- `error` state for validation
- `handleTitleChange` - handle input change with validation
- `handleDescriptionChange` - handle textarea change
- `validate` - title required, min 3 characters
- `reset` - clear all fields

### 3.5 Task Components

**TaskForm.tsx**

- Title input (required, min 3 chars)
- Description textarea (optional)
- Submit button
- Clear form after successful creation

**TaskItem.tsx**

- Display task title (with strikethrough if completed)
- Display description (optional, with strikethrough if completed)
- Edit mode: allow editing title and description
- Toggle button: mark complete/pending
- Delete button
- Save/Cancel buttons in edit mode

**TaskList.tsx**

- Display loading state
- Display error state
- Filter tasks based on current filter (all/active/completed)
- Render TaskItem components

---

## Part 4: Search & Filter

### 4.1 TaskFilter Component (TaskFilter.tsx)

Implement:

1. **Search Input**
   - Text input with search button
   - **Debounce**: Wait 300ms after user stops typing before searching
   - Clear button (✕) when there's text
   - Real-time search as user types

2. **Filter Buttons**
   - Three buttons: All, Active, Completed
   - Visual indication of active filter
   - Reset to page 1 when filter changes

---

## Part 5: Pagination

### 5.1 Pagination Component (Pagination.tsx)

- Display current page and total pages
- Previous/Next buttons
- Disable buttons when no prev/next page available
- Handle page change and refetch tasks

---

## Part 6: Navigation & Routing

### 6.1 Navigation Component (Navigation.tsx)

- App logo/title linking to home
- Display "Welcome, {username} ({role})"
- **Admin-only links** (show only for admin role):
  - Register User
  - Manage Roles
- Logout button

### 6.2 Protected Route (ProtectedRoute.tsx)

- Redirect to login if not authenticated
- Pass current user role to child components
- Handle both authenticated and unauthenticated states

### 6.3 App Layout (AppLayout.tsx)

- Wrap protected content with Navigation
- Render children (page content)

---

## Part 7: Admin Features (12 points)

### 7.1 Register User (RegisterUser.tsx)

- **Access**: Admin only
- Form fields: username, password, role (dropdown)
- Success message after registration
- Clear form after success

### 7.2 Manage Roles (ManageRoles.tsx)

- **Access**: Admin only
- Fetch all users on component mount (only if users array is empty)
- Dropdown to select user to promote
- Filter out already-admin users from dropdown
- Display list of all users with their roles
- Refresh user list after promoting

---

## Part 8: Redux Store Configuration

### 8.1 Store Setup (store.ts)

- Configure Redux store with:
  - auth reducer
  - tasks reducer
- Export `RootState` type
- Export `AppDispatch` type

---

## API Endpoints Reference

### Authentication

| Method | Endpoint                  | Description           | Auth Required |
| ------ | ------------------------- | --------------------- | ------------- |
| POST   | /api/auth/login           | Login user            | No            |
| POST   | /api/auth/register        | Register new user     | No            |
| PUT    | /api/auth/promote/:userId | Promote user to admin | Yes (Admin)   |
| GET    | /api/auth/users           | Get all users         | Yes (Admin)   |

### Tasks

| Method | Endpoint                                                   | Description           | Auth Required |
| ------ | ---------------------------------------------------------- | --------------------- | ------------- |
| GET    | /api/tasks?page=1&limit=10&status={status}&search={search} | Get tasks (paginated) | Yes           |
| POST   | /api/tasks                                                 | Create task           | Yes           |
| PUT    | /api/tasks/:id                                             | Update task           | Yes           |
| DELETE | /api/tasks/:id                                             | Delete task           | Yes           |

---

## Important Notes

1. **Auto-logout on 401**: When API returns 401, automatically logout user and clear localStorage
2. **No auto-login on register**: Registration should NOT log in the user automatically
3. **Admin-only routes**: Register User and Manage Roles pages should only be accessible to admin users
4. **Debounce search**: Implement 300ms debounce for search functionality
5. **Type Safety**: Use TypeScript interfaces for all data types
6. **Error Handling**: Display user-friendly error messages
7. **Loading States**: Show appropriate loading indicators during async operations

---

## Submission Instructions

1. Complete all parts of the exercise
2. Ensure all features work correctly
3. Test with both user and admin accounts
4. Verify pagination, search, and filters work together
5. Submit your code with proper folder structure
