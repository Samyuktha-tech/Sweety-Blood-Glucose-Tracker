
# Sweety Backend

Backend API for the Sweety Blood Glucose Tracker application.

## Technologies

- Node.js
- Express.js
- PostgreSQL
- JSON Web Token (JWT)
- bcrypt
- REST API

## Features

- User registration and login
- Secure password hashing
- JWT authentication
- Create, read, update and delete glucose readings
- User-specific reading access
- Daily glucose reports
- Month-to-date reports
- Previous month reports
- Input validation and error handling

## Project Structure

```text
backend/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── readingController.js
│   └── reportController.js
├── middleware/
│   └── authMiddleware.js
├── routes/
│   ├── authRoutes.js
│   ├── readingRoutes.js
│   └── reportRoutes.js
├── scripts/
│   └── seed.js
├── tests/
├── app.js
├── server.js
├── package.json
├── .env.example
└── README.md
```

## Installation

1. Clone the repository.
2. Open the backend folder.
3. Install dependencies:

```bash
npm install
```

4. Create a PostgreSQL database named `sweety_db`.
5. Create the required users and readings tables.
6. Copy `.env.example` to `.env`.
7. Update the database credentials and JWT secret.

## Run the Backend

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

## Database Seeding

Configure the seed credentials in `.env`, then run:

```bash
npm run seed
```

## API Base URL

```text
http://localhost:5000/api
```

## API Endpoints

### Health

- GET /health

### Authentication

- POST /auth/register
- POST /auth/login

### Readings

- POST /readings
- GET /readings
- GET /readings/:id
- PUT /readings/:id
- DELETE /readings/:id

### Reports

- GET /reports/daily?date=YYYY-MM-DD
- GET /reports/month-to-date
- GET /reports/previous-month

## Authentication

Protected endpoints require a JWT Bearer Token.

```text
Authorization: Bearer YOUR_TOKEN
```

## Validation

- Glucose readings must be whole numbers between 40 and 600.
- Only four predefined reading slots are supported.
- One reading per slot per day is allowed.
- Future reading dates are not allowed.
- Users can access only their own readings.
