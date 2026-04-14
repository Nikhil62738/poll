# ⚡ VoteAI – Smart Voting & AI Poll Platform

A full-stack MERN application for creating polls, voting, and getting AI-powered insights on results.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Chart.js, react-hot-toast |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Charts | Chart.js + react-chartjs-2 |

---

## 📁 Folder Structure

```
voteai/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── pollController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── Poll.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── polls.js
│   │   └── admin.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── Navbar.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Dashboard.js
    │   │   ├── CreatePoll.js
    │   │   ├── PollDetail.js
    │   │   └── AdminPanel.js
    │   ├── utils/
    │   │   └── api.js
    │   ├── App.js
    │   ├── index.css
    │   └── index.js
    ├── .env.example
    └── package.json
```

---

## ⚙️ Local Setup

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- npm or yarn

---

### 1. Clone & Install

```bash
# Backend
cd voteai/backend
npm install

# Frontend
cd ../frontend
npm install
```

---

### 2. Configure Environment Variables

**Backend** — copy `.env.example` to `.env`:
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/voteai
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development

# Optional: enables OpenAI-powered AI insights
OPENAI_API_KEY=sk-...
```

**Frontend** — copy `.env.example` to `.env`:
```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

### 3. Start MongoDB

```bash
# If running locally
mongod
```

Or use a MongoDB Atlas connection string in `MONGODB_URI`.

---

### 4. Run the App

```bash
# Terminal 1 – Backend
cd backend
npm run dev     # uses nodemon for hot-reload
# OR
npm start

# Terminal 2 – Frontend
cd frontend
npm start
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔑 Admin Access

> **The first registered user automatically becomes Admin.**

Sign up at `/register` with your first account to get admin privileges. All subsequent accounts are regular users.

Admin features:
- View all polls (including expired)
- Delete any poll
- View platform stats (total polls, votes, users)
- View all registered users

---

## 🛣️ API Routes

### Auth
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login |
| GET | `/api/auth/me` | ✅ | Get current user |

### Polls
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/polls` | ❌ | Get all polls |
| GET | `/api/polls/:id` | ❌ | Get single poll + AI insight |
| POST | `/api/polls/create` | ✅ | Create a poll |
| POST | `/api/polls/vote/:id` | ✅ | Vote on a poll |

### Admin
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/admin/polls` | ✅ Admin | All polls |
| DELETE | `/api/admin/polls/:id` | ✅ Admin | Delete poll |
| GET | `/api/admin/stats` | ✅ Admin | Platform stats |
| GET | `/api/admin/users` | ✅ Admin | All users |

---

## 🤖 AI Insights

AI insights are **built-in** with rule-based logic — no external API needed:

- Identifies the leading option and its vote share
- Detects dominant wins (>70%) vs competitive races
- Highlights close runner-up situations
- Handles zero-vote states gracefully

**Optional OpenAI upgrade:** Add `OPENAI_API_KEY` to `.env` and the system automatically upgrades to GPT-3.5-powered natural language insights.

---

## 🚀 Deployment

### Backend → Render

1. Push `backend/` to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Add environment variables:
   - `MONGODB_URI` (your Atlas connection string)
   - `JWT_SECRET`
   - `FRONTEND_URL` (your Vercel frontend URL)
   - `NODE_ENV=production`

### Frontend → Vercel

1. Push `frontend/` to GitHub
2. Import on [vercel.com](https://vercel.com)
3. Set environment variable:
   - `REACT_APP_API_URL=https://your-render-app.onrender.com/api`
4. Deploy!

---

## ✨ Features Summary

- 🔐 JWT auth with bcrypt password hashing
- 🗳️ Create polls with 2–5 options and custom expiry
- 📊 Live results with bar and doughnut charts
- 🤖 AI-powered vote analysis and insights
- 🛡️ Anti-fraud: one vote per user per poll (stored voter array)
- 👨‍💼 Admin panel with stats, poll management, user directory
- 🌙 Sleek dark-mode UI with responsive design
- ⚡ Real-time result updates after voting
- 🔄 Filter polls: All / Active / Expired / Mine

---

## 📸 Pages

| Page | Route |
|------|-------|
| Login | `/login` |
| Register | `/register` |
| Poll Dashboard | `/` |
| Create Poll | `/create` |
| Poll Details + Vote | `/poll/:id` |
| Admin Panel | `/admin` |
"# poll" 
