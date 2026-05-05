# QueuePro 🎯
### Multi-Business Appointment & Queue Management System

> A professional, production-ready full-stack web application for small service businesses like clinics, salons, coaching centers, and repair shops to manage walk-in queues and appointments efficiently.

---

## 📸 Features

### For Business Owners
- ✅ Register / login with JWT-secured auth
- ✅ Create & manage services with price and duration
- ✅ Set working hours per day of the week
- ✅ View slot availability for any date
- ✅ View, filter & manage all appointments
- ✅ Manage live walk-in queue in real time
- ✅ Mark queue entries: Waiting → In-Service → Completed
- ✅ Pause / Resume / Close queue instantly
- ✅ Daily summary stats on dashboard
- ✅ Business profile and settings management

### For Customers
- ✅ Register / login
- ✅ Browse businesses by category or search
- ✅ Book appointments with time slot selection
- ✅ Join walk-in queue and get a token number
- ✅ Real-time queue position tracking (auto-refreshes)
- ✅ Cancel appointments with reason
- ✅ View full appointment history
- ✅ Profile management

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Templating | EJS |
| Styling | Custom CSS (no framework dependency) |
| Security | Helmet, CORS, Rate Limiting |
| Session | express-session + connect-flash |

---

## 📁 Folder Structure

```
queuepro/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── ownerController.js
│   │   ├── customerController.js
│   │   └── queueApiController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── BusinessProfile.js
│   │   ├── Service.js
│   │   ├── Appointment.js
│   │   └── QueueEntry.js
│   └── routes/
│       ├── authRoutes.js
│       ├── ownerRoutes.js
│       ├── customerRoutes.js
│       └── queueApiRoutes.js
├── frontend/
│   ├── public/
│   │   ├── css/main.css
│   │   └── js/main.js
│   └── views/
│       ├── partials/
│       │   ├── head.ejs
│       │   ├── flash.ejs
│       │   ├── owner-sidebar.ejs
│       │   └── customer-sidebar.ejs
│       ├── auth/
│       │   ├── login.ejs
│       │   └── register.ejs
│       ├── owner/
│       │   ├── dashboard.ejs
│       │   ├── services.ejs
│       │   ├── appointments.ejs
│       │   ├── queue.ejs
│       │   ├── slots.ejs
│       │   └── profile.ejs
│       ├── customer/
│       │   ├── dashboard.ejs
│       │   ├── businesses.ejs
│       │   ├── booking.ejs
│       │   ├── appointments.ejs
│       │   ├── queue-join.ejs
│       │   ├── queue-status.ejs
│       │   └── profile.ejs
│       ├── landing.ejs
│       ├── 404.ejs
│       └── error.ejs
├── seed/
│   └── seed.js
├── server.js
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## ⚡ Quick Start (Local Development)

### Prerequisites
- Node.js v16+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/queuepro.git
cd queuepro
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/queuepro
JWT_SECRET=your_super_secret_jwt_key_here
SESSION_SECRET=your_session_secret_here
NODE_ENV=development
```

### 3. Seed Demo Data

```bash
npm run seed
```

This creates demo accounts:
- **Owner:** `owner@demo.com` / `demo123`
- **Salon Owner:** `salon@demo.com` / `demo123`
- **Customer:** `customer@demo.com` / `demo123`

### 4. Start the Server

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

Visit: [http://localhost:3000](http://localhost:3000)

---

## 🌐 Deployment Guide

### Deploy to Render (Free Tier)

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Set:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
5. Add Environment Variables:
   ```
   MONGODB_URI=mongodb+srv://...  (from MongoDB Atlas)
   JWT_SECRET=your_secret
   SESSION_SECRET=your_session_secret
   NODE_ENV=production
   ```
6. Deploy!

### Deploy to Railway

```bash
npm install -g @railway/cli
railway login
railway init
railway up
```
Add environment variables in Railway dashboard.

### MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create free cluster → Database Access → Add user
3. Network Access → Allow All (`0.0.0.0/0`)
4. Connect → Compass/Application → Copy URI
5. Paste as `MONGODB_URI` in environment variables

---

## 🔌 API Routes Summary

### Auth Routes (`/`)
| Method | Route | Description |
|---|---|---|
| GET | `/` | Landing page |
| GET | `/login` | Login page |
| POST | `/login` | Process login |
| GET | `/register` | Register page |
| POST | `/register` | Process register |
| GET | `/logout` | Logout |

### Owner Routes (`/owner/*` — auth required, role: owner)
| Method | Route | Description |
|---|---|---|
| GET | `/owner/dashboard` | Owner dashboard |
| GET | `/owner/services` | Services list |
| POST | `/owner/services` | Create service |
| POST | `/owner/services/:id/update` | Update service |
| POST | `/owner/services/:id/delete` | Deactivate service |
| GET | `/owner/appointments` | Appointments list |
| POST | `/owner/appointments/:id/status` | Update status |
| GET | `/owner/queue` | Live queue |
| POST | `/owner/queue/:id/status` | Update queue entry |
| POST | `/owner/queue/toggle` | Open/Close/Pause queue |
| GET | `/owner/slots` | Slot manager |
| GET | `/owner/profile` | Business profile |
| POST | `/owner/profile` | Update profile |
| POST | `/owner/profile/hours` | Update hours |

### Customer Routes (`/customer/*` — auth required, role: customer)
| Method | Route | Description |
|---|---|---|
| GET | `/customer/dashboard` | Customer dashboard |
| GET | `/customer/browse` | Browse businesses |
| GET | `/customer/book/:businessId` | Booking page |
| POST | `/customer/book` | Create appointment |
| GET | `/customer/appointments` | My appointments |
| POST | `/customer/appointments/:id/cancel` | Cancel appointment |
| GET | `/customer/queue/:businessId` | Queue join page |
| POST | `/customer/queue/join` | Join queue |
| GET | `/customer/queue-status/:id` | Queue status |
| POST | `/customer/queue/:id/leave` | Leave queue |
| GET | `/customer/profile` | Profile page |
| POST | `/customer/profile` | Update profile |

### API Routes (`/api/*`)
| Method | Route | Description |
|---|---|---|
| GET | `/api/queue/status/:id` | Live queue status (polling) |
| GET | `/api/queue/business` | Business queue data |

---

## 📊 Database Models

### User
```javascript
{ name, email, password, role: ['owner','customer'], phone, isActive }
```

### BusinessProfile
```javascript
{ owner, businessName, category, description, phone, email, address,
  workingHours: [{day, isOpen, openTime, closeTime}],
  queueActive, queuePaused, avgServiceTime }
```

### Service
```javascript
{ business, owner, name, description, duration, price, category, isActive }
```

### Appointment
```javascript
{ customer, business, service, date, timeSlot, endTime,
  status: ['pending','confirmed','in-service','completed','cancelled','no-show'],
  notes, cancelReason }
```

### QueueEntry
```javascript
{ business, customer, service, tokenNumber, position, status,
  estimatedWaitTime, joinedAt, calledAt, completedAt, date }
```

---

## 🔒 Security Features

- **bcryptjs** — Password hashing (salt rounds: 12)
- **JWT** — Stateless auth with 7-day expiry
- **Helmet** — HTTP security headers
- **CORS** — Cross-origin control
- **Rate Limiting** — 200 req/15min on API routes
- **HTTP-only cookies** — Token stored securely
- **Role-based middleware** — Owner/Customer separation
- **Input validation** — Server-side on all forms
- **Double-booking prevention** — Unique index on slots

---

## 🚀 Future Scope

- [ ] SMS/Email notifications (Twilio / Nodemailer)
- [ ] Real-time push via Socket.io (replace polling)
- [ ] Multi-branch business support
- [ ] Staff/employee role
- [ ] Online payment integration (Razorpay)
- [ ] Customer loyalty points
- [ ] QR code for queue entry
- [ ] Analytics dashboard (charts)
- [ ] Mobile app (React Native)
- [ ] Admin super-panel

---

## 👨‍💻 Built With

- Node.js & Express.js for the backend
- MongoDB & Mongoose for data persistence
- EJS for server-side templating
- Custom CSS with CSS variables for clean, responsive UI
- JWT for authentication
- Helmet & Rate Limiting for security

---

## 📄 License

MIT License. Free for personal, academic, and commercial use.

---

> Built as a full-stack college project + portfolio piece. Demonstrates MVC architecture, JWT auth, role-based access, REST APIs, and real-world UI/UX.
