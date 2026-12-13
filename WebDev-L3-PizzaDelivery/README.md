# 🍕 Pizza Delivery Full-Stack Application

**Track:** Web Development & Designing | **Level:** 3 | **Task:** Pizza Delivery Full-Stack App
**Internship:** Oasis Infobyte (OIBSIP)

A full-stack pizza ordering and inventory management platform with separate
**User** and **Admin** roles. Users can build a custom pizza, pay online and
track their order. Admins manage stock and orders.

## 🎥 Demo
- Demo video: _add LinkedIn / video link here_

## 📸 Screenshots
Screenshots are available in the [`screenshots`](./screenshots) folder.

## 🛠️ Tech Stack

| Part | Technology |
|------|-----------|
| Frontend | React.js |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Authentication | JWT, bcrypt |
| Email | Nodemailer |
| Scheduler | node-cron |
| Payment | Razorpay (test mode) |

## ✅ Features and Progress

### User Side
- [x] Registration with email verification
- [x] Login with JWT authorisation
- [x] Forgot password (email reset link)
- [ ] Dashboard with available pizza varieties
- [ ] Custom pizza builder (base, sauce, cheese, vegetables)
- [ ] Order summary page
- [ ] Razorpay checkout (test mode)
- [ ] Real-time order status tracking

### Admin Side
- [ ] Separate admin login
- [ ] Inventory dashboard
- [ ] Automatic stock decrement after each order
- [ ] Manual stock update
- [ ] Low-stock email alert using node-cron
- [ ] Order management panel with live status updates

## 📁 Project Structure

```
WebDev-L3-PizzaDelivery/
├── server/
│   ├── config/         # database connection
│   ├── controllers/    # business logic
│   ├── middleware/     # JWT auth middleware
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API routes
│   ├── utils/          # email helper
│   ├── .env.example
│   └── server.js
├── client/             # React frontend (coming soon)
├── screenshots/
└── README.md
```

## ⚙️ Setup and Installation

### Prerequisites
- Node.js 18 or higher
- MongoDB Atlas account (or local MongoDB)
- Gmail account with an App Password
- Razorpay test keys (needed for the payment phase)

### Backend

```bash
cd server
npm install
```

Create a `.env` file inside `server/` (see `.env.example`):

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password
```

Start the server:

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

## 🔌 API Endpoints (Auth)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register and send verification email | Public |
| GET | `/api/auth/verify-email/:token` | Verify email address | Public |
| POST | `/api/auth/login` | Login and receive JWT | Public |
| POST | `/api/auth/forgot-password` | Send password reset email | Public |
| POST | `/api/auth/reset-password/:token` | Set a new password | Public |
| GET | `/api/auth/me` | Get current user | Private (JWT) |

## 🔐 Security Practices
- Passwords are hashed with bcrypt before saving
- Verification and reset tokens are stored as SHA-256 hashes and expire
- Login does not reveal whether the email or the password was wrong
- Secrets are kept in `.env` (never committed to GitHub)

## 👤 Author
**Abhishek Sharma**
GitHub: [@your-username](https://github.com/SigmaCoder-Ui)
LinkedIn: [your-profile](www.linkedin.com/in/abhishek-sharma-a9319228a)

#oasisinfobyte #webdevelopment #internship
