# Pomegranate Detection Server

Backend API server for the Pomegranate Disease Detection Application.

## Features

- User authentication with JWT
- Image upload and classification
- Backend verification using TensorFlow.js
- Admin panel with statistics
- Activity logging
- Email notifications (optional)
- AWS S3 integration ready (optional)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

3. Configure environment variables in `.env`:
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `EMAIL_USER`, `EMAIL_PASS` - For email notifications (optional)
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` - Admin account credentials

4. Create uploads directory:
```bash
mkdir uploads
```

## Running the Server

### Development:
```bash
npm run dev
```

### Production:
```bash
npm start
```

Server will run on port 5000 (or PORT from .env).

## API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - Login user
- `GET /me` - Get current user (protected)

### Uploads (`/api/uploads`)
- `POST /` - Upload image (protected)
- `GET /history` - Get user's upload history (protected)
- `GET /all` - Get all uploads (admin only)

### Admin (`/api/admin`)
- `GET /stats` - Get dashboard statistics (admin only)
- `PATCH /review/:id` - Update image status (admin only)
- `DELETE /image/:id` - Delete image (admin only)

### Activity (`/api/activity`)
- `GET /` - Get activity log (protected)
- `GET /?all=true` - Get all activity (admin only)

## Environment Variables

See `.env.example` for all available environment variables.

