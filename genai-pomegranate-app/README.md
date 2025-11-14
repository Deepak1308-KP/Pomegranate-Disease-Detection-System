# GenAI Pomegranate Detection App - MERN Stack

A complete production-ready MERN (MongoDB, Express, React, Node.js) stack application for pomegranate disease detection using AI/ML.

## 📁 Project Structure

```
genai-pomegranate-app/
├── client/                    # Frontend React Application
│   ├── public/               # Public assets
│   ├── src/                  # React source code
│   │   ├── api/             # API integration
│   │   ├── components/      # React components
│   │   ├── context/         # React Context
│   │   ├── pages/           # Page components
│   │   ├── utils/           # Utility functions
│   │   ├── App.js           # Main app component
│   │   └── index.js         # Entry point
│   ├── package.json         # Frontend dependencies
│   └── .env                 # Frontend environment variables
│
├── server/                    # Backend API Server
│   ├── src/
│   │   ├── models/          # MongoDB models
│   │   ├── routes/          # API routes
│   │   ├── utils/           # Utility functions
│   │   └── index.js         # Server entry point
│   ├── uploads/             # Image storage (local)
│   ├── package.json         # Backend dependencies
│   └── .env                 # Backend environment variables
│
├── README.md                 # This file
├── SETUP_GUIDE.md           # Detailed setup instructions
├── DEPLOYMENT.md            # Deployment guide
└── PROJECT_SUMMARY.md       # Feature summary
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### Installation

1. **Install Backend Dependencies:**
```bash
cd server
npm install
```

2. **Install Frontend Dependencies:**
```bash
cd ../client
npm install
```

3. **Configure Environment Variables:**

**Backend (`server/.env`):**
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/pomegranate_db
JWT_SECRET=your_super_secret_jwt_key
PORT=5000
ADMIN_EMAIL=admin@pomegranate.com
ADMIN_PASSWORD=admin123
FRONTEND_URL=http://localhost:3000
```

**Frontend (`client/.env`):**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

4. **Create Uploads Directory:**
```bash
cd ../server
mkdir uploads
```

5. **Start Development Servers:**

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm start
```

The app will be available at:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api

## 🔐 Default Admin Credentials

- **Email:** `admin@pomegranate.com`
- **Password:** `admin123`

⚠️ **Change these in production!**

## ✨ Features

- ✅ JWT Authentication (Register, Login)
- ✅ AI-Powered Image Validation (TensorFlow.js)
- ✅ Disease Detection (5+ diseases)
- ✅ Upload History with Pagination
- ✅ Admin Dashboard with Statistics
- ✅ Activity Logging System
- ✅ Email Notifications (Optional)
- ✅ Image Compression (<1MB)
- ✅ Dark/Light Theme Toggle
- ✅ Protected Routes
- ✅ Role-Based Access Control

## 📚 Documentation

- `SETUP_GUIDE.md` - Detailed setup instructions
- `DEPLOYMENT.md` - Production deployment guide
- `PROJECT_SUMMARY.md` - Complete feature list
- `server/README.md` - Backend API documentation

## 🛠️ Tech Stack

**Frontend:**
- React 19.2.0
- React Router DOM 7.9.5
- TensorFlow.js & MobileNet
- Axios
- Browser Image Compression

**Backend:**
- Node.js + Express
- MongoDB with Mongoose
- JWT Authentication
- Multer (File Uploads)
- TensorFlow.js Node
- Nodemailer

## 📖 API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - Login user
- `GET /me` - Get current user (protected)

### Uploads (`/api/uploads`)
- `POST /` - Upload image (protected)
- `GET /history` - Get user's history (protected)
- `GET /all` - Get all uploads (admin only)

### Admin (`/api/admin`)
- `GET /stats` - Dashboard statistics (admin only)
- `PATCH /review/:id` - Update image status (admin only)
- `DELETE /image/:id` - Delete image (admin only)

### Activity (`/api/activity`)
- `GET /` - Get activity log (protected)

## 🚢 Deployment

See `DEPLOYMENT.md` for detailed deployment instructions.

- **Frontend:** Deploy `client/` folder to Vercel
- **Backend:** Deploy `server/` folder to Render/Railway
- **Database:** MongoDB Atlas

## 📝 License

ISC

---

**Built with ❤️ for Pomegranate Farmers**

**Built with ❤️ for Pomegranate Farmers**
