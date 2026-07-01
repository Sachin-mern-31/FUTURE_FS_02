# Mini CRM

Professional mini CRM built with Node.js, Express, MongoDB Atlas, JWT authentication, and a responsive admin dashboard.

## Features

- Admin login with JWT
- Lead CRUD management
- Search, filter, sort, pagination
- Export leads to CSV
- Responsive dark/light admin dashboard
- Seed admin account script

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the project root with:
   ```env
   MONGO_URI=your_mongodb_atlas_uri
   JWT_SECRET=your_jwt_secret
   PORT=5000
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=securePassword123
   ```
3. Seed the admin user:
   ```bash
   npm run seed
   ```
4. Start the REST API server:
   ```bash
   npm run dev
   ```
5. Start the client on a separate port:
   ```bash
   npm run client
   ```
6. Open the client in your browser at `http://localhost:3000`.

## API Endpoints

- `POST /api/auth/login`
- `GET /api/leads`
- `POST /api/leads`
- `GET /api/leads/:id`
- `PUT /api/leads/:id`
- `DELETE /api/leads/:id`
- `GET /api/leads/search`
- `GET /api/leads/export`

## Frontend

Build the frontend in `/client` and serve static assets from `/public`.
