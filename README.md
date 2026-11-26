# Sweety – Blood Glucose Tracker

A full-stack web application that helps users record, manage and monitor their daily blood glucose readings. Sweety provides secure authentication, reading management, glucose reports and a monthly trend chart through a clean and responsive interface.

## Project Overview

Sweety is designed to help users maintain their blood glucose records in one place. Users can create an account, securely log in, record glucose readings for different daily time slots, update or delete their readings, and review their glucose history through reports and visual charts.

The application follows a full-stack architecture using React.js for the frontend, Node.js and Express.js for the backend, and PostgreSQL for database management.

## Key Features

### Authentication and Security
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes and authenticated API access.
- User-specific reading access to ensure data isolation.

### Blood Glucose Readings
- Add, view, update and delete glucose readings.
- Record readings by date and time slot.
- Supported time slots:
  - Morning
  - After Breakfast
  - After Lunch
  - After Dinner
- Validate glucose values between 40 and 600 mg/dL.
- Prevent duplicate readings for the same user, date and time slot.
- Restrict future-dated readings.
- Allow a maximum of four readings per day.

### Dashboard
- Display today's total readings.
- Show the highest, lowest and average glucose values.
- Display today's individual readings.
- Visualize monthly glucose trends using a line chart.

### Reports
- Daily glucose report.
- Month-to-date report.
- Previous month's report.
- Maximum, minimum, average and total reading calculations.
- Individual readings and time slots in the daily report.
- Appropriate empty states when no readings are available.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Build Tool | Vite |
| Chart Library | Recharts |
| API Integration | Axios |
| Routing | React Router DOM |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT |
| Password Security | bcrypt |
| Development Tools | VS Code, Postman, pgAdmin, Git, GitHub |

## Project Structure

```text
Sweety-Blood-Glucose-Tracker/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── scripts/
│   │   └── seed.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
│
├── postman/
├── .gitignore
└── README.md
```

## Prerequisites

Make sure the following software is installed:

- Node.js and npm
- PostgreSQL
- pgAdmin (optional, for database management)
- Git
- VS Code or another code editor

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Sweety-Blood-Glucose-Tracker
```

### 2. Database Setup

1. Start your PostgreSQL server.
2. Open pgAdmin.
3. Create a database named `sweety_db`:

```sql
CREATE DATABASE sweety_db;
```

4. Open the newly created database using the Query Tool.
5. Execute the SQL file located at `backend/database/schema.sql` to create the required tables and constraints.

**Database Tables**

**Users**
- Stores registered user information.
- Stores securely hashed passwords.

**Readings**
- Stores user-specific blood glucose readings.
- Maintains reading date, time slot, and glucose value.
- Associates each reading with its respective user.
### 3. Backend Setup

Open a terminal in the project root and run:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory.

Configure the following environment variables with your local PostgreSQL credentials:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=sweety_db
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password

JWT_SECRET=your_secure_jwt_secret

SEED_USER_EMAIL=demo@example.com
SEED_USER_PASSWORD=your_demo_password
```

**Important:** Replace the example values with your own local configuration. Never publish your actual `.env` file or database credentials.

Start the backend server:

```bash
npm start
```

The backend API will be available at:

```text
http://localhost:5000
```

### 4. Seed Demo Data

To create the demo user and sample glucose readings, execute:

```bash
npm run seed
```

The seed script uses the `SEED_USER_EMAIL` and `SEED_USER_PASSWORD` environment variables.

Use the same credentials configured in your local `.env` file to log in to the application.

### 5. Frontend Setup

Open a new terminal and run:

```bash
cd frontend
npm install
npm install axios react-router-dom recharts
```

Start the frontend development server:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

## API Documentation

All backend endpoints use the base URL:

```text
http://localhost:5000/api
```

### Authentication APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | No |
| POST | `/auth/login` | Authenticate a user | No |

### Blood Glucose Reading APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/readings` | Create a reading | Required |
| GET | `/readings` | Retrieve readings | Required |
| GET | `/readings/:id` | Retrieve a specific reading | Required |
| PUT | `/readings/:id` | Update a reading | Required |
| DELETE | `/readings/:id` | Delete a reading | Required |

### Report APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/reports/daily?date=YYYY-MM-DD` | Retrieve daily report | Required |
| GET | `/reports/month-to-date` | Retrieve current month's report | Required |
| GET | `/reports/previous-month` | Retrieve previous month's report | Required |

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check backend API status |

**Authentication:** Protected endpoints require a valid JWT access token in the request header:

```http
Authorization: Bearer <your_jwt_token>
```

## Validation and Business Rules

- All required reading fields must be provided.
- Glucose values must be whole numbers between 40 and 600 mg/dL.
- Only supported time slots are accepted.
- A user can record only one reading per time slot per day.
- A maximum of four readings is allowed per user per day.
- Future reading dates are not permitted.
- Users can only access and manage their own readings.

## Testing

The application was tested using Postman and the browser.

Testing includes:
- User registration and login.
- JWT authentication and protected routes.
- Reading creation, retrieval, updating and deletion.
- Reading validation and duplicate-slot prevention.
- User data isolation.
- Daily, month-to-date and previous-month reports.
- Dashboard summary calculations.
- Monthly glucose trend chart.
- Frontend and backend integration.

## Screenshots

Application screenshots can be added here to demonstrate the main features.

Suggested screenshots:
- Login --> screenshots/login.png
- Registration page --> screenshots/register.png
- Dashboard with monthly glucose trend chart --> screenshots/dashboard.png
- Blood Glucose Readings page --> screenshots/readings.png
- Daily Report page --> screenshots/daily-report.png
- Month-to-Date --> screenshots/monthly-reports.png

## Application Demo Video

Watch the 2–3 minute screen recording demonstrating the Sweety Blood Glucose Tracker application:

https://drive.google.com/file/d/1PWaKSzTjOlKdUKvY3T2gwva70jSe17Tq/view?usp=sharing

## Future Improvements

Potential enhancements include:
- Pagination for reading history.
- Automated frontend tests.
- Docker-based application setup.
- Additional glucose analytics and visualizations.

## Notes

- This project was developed as a full-stack application using React.js, Node.js, Express.js and PostgreSQL.
- The frontend and backend run as separate development servers.
- PostgreSQL must be running before starting the backend.
- Environment variables must be configured locally before running the application.
- Demo credentials are configured through environment variables and should not be committed to the repository.

## Author

**Developed as a Full-Stack Developer Assignment**

**Project:** Sweety – Blood Glucose Tracker

**Technologies:** React.js | Node.js | Express.js | PostgreSQL