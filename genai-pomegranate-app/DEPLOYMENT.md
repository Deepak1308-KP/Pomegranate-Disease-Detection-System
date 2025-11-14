# Deployment Guide

## 🚀 Deployment Instructions

### Frontend Deployment (Vercel)

1. **Install Vercel CLI (optional):**
```bash
npm install -g vercel
```

2. **Build the project:**
```bash
npm run build
```

3. **Deploy to Vercel:**
```bash
vercel
```
Or use Vercel dashboard:
- Connect your GitHub repository
- Set build command: `npm run build`
- Set output directory: `build`
- Add environment variable: `REACT_APP_API_URL` = your backend URL

### Backend Deployment (Render/Railway)

#### Option 1: Render

1. **Create new Web Service:**
   - Connect GitHub repository
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`

2. **Set Environment Variables:**
   - `MONGO_URI` - Your MongoDB Atlas connection string
   - `JWT_SECRET` - Strong random string
   - `PORT` - 5000 (or let Render assign)
   - `ADMIN_EMAIL` - Admin email
   - `ADMIN_PASSWORD` - Admin password
   - `EMAIL_USER` - Email for notifications (optional)
   - `EMAIL_PASS` - Email password (optional)
   - `FRONTEND_URL` - Your frontend URL (for CORS)

3. **Create uploads directory:**
   - Add to Render environment: Create persistent disk for `/uploads`

#### Option 2: Railway

1. **Create new project:**
   - Connect GitHub repository
   - Add new service from `server` folder

2. **Set Environment Variables:**
   - Same as Render configuration

3. **Deploy:**
   - Railway will auto-deploy on push

### MongoDB Atlas Setup

1. **Create Cluster:**
   - Go to MongoDB Atlas
   - Create free M0 cluster
   - Wait for cluster to be created

2. **Configure Network Access:**
   - Add IP address: `0.0.0.0/0` (for all IPs) or specific IPs
   - Save changes

3. **Create Database User:**
   - Create user with read/write access
   - Save username and password

4. **Get Connection String:**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy connection string
   - Replace `<password>` and `<dbname>` with actual values

### AWS S3 Setup (Optional - for Production)

1. **Create S3 Bucket:**
   - Go to AWS S3 Console
   - Create bucket
   - Configure CORS settings

2. **Create IAM User:**
   - Create user with S3 access
   - Generate access keys

3. **Update Backend:**
   - Uncomment code in `server/src/utils/s3Upload.js`
   - Add AWS credentials to `.env`:
     ```
     AWS_ACCESS_KEY_ID=your_access_key
     AWS_SECRET_ACCESS_KEY=your_secret_key
     AWS_BUCKET_NAME=your_bucket_name
     AWS_REGION=us-east-1
     ```

### Environment Variables Checklist

**Backend (`.env`):**
- ✅ `MONGO_URI` - MongoDB connection string
- ✅ `JWT_SECRET` - Strong random string (min 32 characters)
- ✅ `PORT` - Server port (default: 5000)
- ✅ `NODE_ENV` - `production` or `development`
- ✅ `ADMIN_EMAIL` - Admin account email
- ✅ `ADMIN_PASSWORD` - Admin account password
- ✅ `EMAIL_USER` - Email for notifications (optional)
- ✅ `EMAIL_PASS` - Email app password (optional)
- ✅ `EMAIL_HOST` - SMTP host (optional)
- ✅ `EMAIL_PORT` - SMTP port (optional)
- ✅ `FRONTEND_URL` - Frontend deployment URL
- ✅ `AWS_ACCESS_KEY_ID` - AWS S3 access key (optional)
- ✅ `AWS_SECRET_ACCESS_KEY` - AWS S3 secret key (optional)
- ✅ `AWS_BUCKET_NAME` - S3 bucket name (optional)
- ✅ `AWS_REGION` - AWS region (optional)

**Frontend (`.env` or Vercel):**
- ✅ `REACT_APP_API_URL` - Backend API URL

## 🔒 Security Checklist

- [ ] Change default admin credentials
- [ ] Use strong JWT_SECRET (32+ characters)
- [ ] Enable MongoDB Atlas IP whitelisting
- [ ] Use HTTPS in production
- [ ] Enable CORS for specific origins only
- [ ] Set up proper error logging
- [ ] Configure rate limiting (recommended)
- [ ] Set up file upload size limits
- [ ] Enable MongoDB Atlas encryption
- [ ] Use environment variables (never commit `.env`)

## 📊 Post-Deployment Testing

1. **Test Authentication:**
   - Register new user
   - Login
   - Access protected routes

2. **Test Image Upload:**
   - Upload pomegranate image
   - Verify validation works
   - Check disease detection

3. **Test Admin Features:**
   - Login as admin
   - View dashboard statistics
   - Update image status
   - Delete images

4. **Test History:**
   - View upload history
   - Check pagination

5. **Test Activity Log:**
   - View activity log
   - Verify all events are logged

## 🐛 Troubleshooting

**Frontend can't connect to backend:**
- Check `REACT_APP_API_URL` is correct
- Verify backend is running
- Check CORS settings

**MongoDB connection fails:**
- Verify connection string is correct
- Check IP whitelist in Atlas
- Verify credentials

**File uploads fail:**
- Check uploads directory exists
- Verify file size limits
- Check disk space

**Email not working:**
- Verify email credentials
- Check SMTP settings
- Verify app password for Gmail

## 📞 Support

For deployment issues, check:
1. Server logs (Render/Railway dashboard)
2. MongoDB Atlas connection logs
3. Browser console for frontend errors
4. Network tab for API errors

---

**Good luck with your deployment! 🚀**

