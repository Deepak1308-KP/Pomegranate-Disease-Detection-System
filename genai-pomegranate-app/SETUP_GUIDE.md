# Setup Guide - Pomegranate Detection App

This guide will help you set up and run the MERN stack Pomegranate Detection application locally.

## 📋 Prerequisites

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **MongoDB Atlas** account (free tier works) - [Sign up](https://www.mongodb.com/cloud/atlas)
- **Git** (optional, for cloning)

## 🚀 Quick Start

### Step 1: Clone/Navigate to Project

```bash
cd genai-pomegranate-app
```

### Step 2: Install Dependencies

**Install Backend Dependencies:**
```bash
cd server
npm install
```

**Install Frontend Dependencies:**
```bash
cd ../client
npm install
```

**Or install all at once (from root):**
```bash
npm run install-all
```

### Step 3: Set Up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user (username & password)
4. Whitelist your IP address (or use `0.0.0.0/0` for development)
5. Get your connection string:
   - Click "Connect" → "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/dbname`)

### Step 4: Configure Environment Variables

**Backend (`server/.env`):**
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/pomegranate_db
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
PORT=5000
NODE_ENV=development
ADMIN_EMAIL=admin@pomegranate.com
ADMIN_PASSWORD=admin123
FRONTEND_URL=http://localhost:3000

# Optional: Email Configuration (for notifications)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Optional: AWS S3 Configuration (for production image storage)
AWS_ACCESS_KEY=your-aws-access-key
AWS_SECRET_KEY=your-aws-secret-key
AWS_REGION=us-east-1
AWS_BUCKET=your-bucket-name
```

**Frontend (`client/.env`):**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 5: Create Uploads Directory

```bash
cd server
mkdir uploads
```

### Step 6: Start the Application

**Option A: Run Separately (Recommended for Development)**

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```
Backend will run on: `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd client
npm start
```
Frontend will run on: `http://localhost:3000`

**Option B: Run Both Together (from root):**
```bash
npm run dev
```
This requires `concurrently` package (already included in root `package.json`).

## ✅ Verify Installation

1. **Backend:** Open `http://localhost:5000/api/health` (if health endpoint exists)
2. **Frontend:** Open `http://localhost:3000`
3. **Test Registration:** Create a new account
4. **Test Upload:** Upload a pomegranate image

## 🔐 Default Admin Account

After first run, you can create an admin account manually in MongoDB or use the seed script (if available).

**Default Admin (if seeded):**
- Email: `admin@pomegranate.com`
- Password: `admin123`

⚠️ **Change these credentials in production!**

## 🐛 Troubleshooting

### Port Already in Use

**Backend (5000):**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:5000 | xargs kill
```

**Frontend (3000):**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill
```

### MongoDB Connection Error

- Check your connection string
- Verify IP whitelist includes your IP
- Check username/password are correct
- Ensure cluster is running (not paused)

### Module Not Found Errors

```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### CORS Errors

- Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL
- Check backend CORS configuration in `server/src/index.js`

## 📚 Next Steps

- Read `README.md` for project overview
- Check `DEPLOYMENT.md` for production deployment
- Review `PROJECT_SUMMARY.md` for feature list

## 🆘 Need Help?

- Check the console for error messages
- Verify all environment variables are set
- Ensure MongoDB Atlas cluster is running
- Make sure both servers are running

---

**Happy Coding! 🍇**
