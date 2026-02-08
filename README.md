# Employee Management System

A secure Employee Management System built with React, Express, and Antigravity's RBAC principles.

## Features

- **Role-Based Access Control (RBAC)**: Admin, Manager, and Employee roles.
- **Secure Authentication**: JWT-based authentication.
- **Dynamic Dashboard**: Layout and data adapt based on user role.
- **Protected API Routes**: Sensitive endpoints are guarded by custom middleware.
- **Unit Testing**: Permission logic is tested with Vitest.

## Tech Stack

- **Frontend**: React (Vite)
- **Backend**: Node.js, Express
- **Testing**: Vitest, Supertest
- **Styling**: Custom CSS (Dark Theme, Glassmorphism)

## Getting Started

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Run Development Server:**
    ```bash
    npm run dev
    ```
    This starts both the React frontend and the Express backend concurrently.
    - Frontend: http://localhost:5173
    - Backend: http://localhost:3000

3.  **Run Tests:**
    ```bash
    npm test
    ```

## Credentials

Use the following credentials to test different roles:

| Role     | Username | Password | Access |
| :------- | :------- | :------- | :----- |
| Admin    | admin    | password | Full Access, Sensitive Metrics |
| Manager  | manager  | password | Team Stats, Manager Routes |
| Employee | employee | password | My Tasks |

## Architecture

- **`server.js`**: Express server with custom `authenticateToken` and `authorizeRole` middleware.
- **`src/App.jsx`**: Main React component handling login state and dashboard rendering.
- **`tests/auth.test.js`**: Unit tests verifying API security and role enforcement.
