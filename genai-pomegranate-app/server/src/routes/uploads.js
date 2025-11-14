const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
const ImageRecord = require('../models/ImageRecord');
const ActivityLog = require('../models/ActivityLog');
const { verifyToken } = require('../utils/verifyToken');
const { classifyImage } = require('../utils/classifyImage');
const { sendVerificationEmail } = require('../utils/email');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    await fs.ensureDir(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Rename file: pomegranate_timestamp.jpg
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const filename = `pomegranate_${timestamp}${ext}`;
    cb(null, filename);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
    }
  }
});

// Helper to log activity
const logActivity = async (userId, action, details = {}, req = null) => {
  try {
    await ActivityLog.create({
      userId,
      action,
      details,
      ipAddress: req?.ip || req?.connection?.remoteAddress,
      userAgent: req?.get('user-agent')
    });
  } catch (error) {
    console.error('Error logging activity:', error);
  }
};

// @route   POST /api/uploads
// @desc    Upload and classify image
// @access  Private
router.post('/', verifyToken, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }

    const { frontendClassification, diseaseDetection } = req.body;
    let frontendData = null;
    let diseaseData = null;

    // Parse frontend classification data
    if (frontendClassification) {
      try {
        frontendData = typeof frontendClassification === 'string' 
          ? JSON.parse(frontendClassification) 
          : frontendClassification;
      } catch (e) {
        console.error('Error parsing frontendClassification:', e);
      }
    }

    // Parse disease detection data
    if (diseaseDetection) {
      try {
        diseaseData = typeof diseaseDetection === 'string' 
          ? JSON.parse(diseaseDetection) 
          : diseaseDetection;
      } catch (e) {
        console.error('Error parsing diseaseDetection:', e);
      }
    }

    // Backend verification (optional - runs server-side classification)
    let backendVerification = null;
    let status = 'needs_review';

    try {
      const verification = await classifyImage(req.file.path);
      backendVerification = {
        verified: verification.isPomegranate,
        confidence: verification.confidence,
        predictions: verification.predictions,
        verifiedAt: new Date()
      };

      // Determine status based on frontend and backend verification
      const frontendIsPomegranate = frontendData?.isPomegranate || false;
      const backendIsPomegranate = verification.isPomegranate;

      if (frontendIsPomegranate && backendIsPomegranate) {
        status = 'verified';
      } else if (!frontendIsPomegranate && !backendIsPomegranate) {
        status = 'rejected';
      } else {
        // Disagreement - needs manual review
        status = 'needs_review';
      }
    } catch (error) {
      console.error('Backend verification error:', error);
      // If backend verification fails, use frontend result
      if (frontendData?.isPomegranate) {
        status = 'verified';
      } else {
        status = 'rejected';
      }
    }

    // Create image record
    const imageRecord = await ImageRecord.create({
      userId: req.user._id,
      filename: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      frontendClassification: frontendData || {
        isPomegranate: false,
        confidence: 0,
        predictions: []
      },
      backendVerification,
      status,
      diseaseDetection: diseaseData || {
        detected: false,
        disease: null,
        confidence: 0
      }
    });

    // Log activity
    await logActivity(
      req.user._id, 
      status === 'verified' ? 'image_verified' : 'image_rejected',
      { 
        imageId: imageRecord._id,
        filename: req.file.filename,
        status,
        confidence: frontendData?.confidence || 0
      },
      req
    );

    // Send email notification (optional)
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      sendVerificationEmail(
        req.user.email,
        status,
        frontendData?.confidence || 0,
        diseaseData
      ).catch(err => console.error('Failed to send email:', err));
    }

    res.status(201).json({
      message: 'Image uploaded successfully',
      imageRecord: {
        id: imageRecord._id,
        filename: imageRecord.filename,
        originalName: imageRecord.originalName,
        filePath: `/uploads/${imageRecord.filename}`,
        status: imageRecord.status,
        frontendClassification: imageRecord.frontendClassification,
        backendVerification: imageRecord.backendVerification,
        diseaseDetection: imageRecord.diseaseDetection,
        uploadedAt: imageRecord.uploadedAt
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up uploaded file if record creation failed
    if (req.file && req.file.path) {
      fs.remove(req.file.path).catch(err => console.error('Failed to delete file:', err));
    }

    res.status(500).json({ 
      message: 'Upload failed', 
      error: error.message 
    });
  }
});

// @route   GET /api/uploads/history
// @desc    Get user's upload history
// @access  Private
router.get('/history', verifyToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const images = await ImageRecord.find({ userId: req.user._id })
      .sort({ uploadedAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-filePath'); // Don't send full file path

    const total = await ImageRecord.countDocuments({ userId: req.user._id });

    res.json({
      images: images.map(img => ({
        id: img._id,
        filename: img.filename,
        originalName: img.originalName,
        filePath: `/uploads/${img.filename}`,
        fileSize: img.fileSize,
        status: img.status,
        frontendClassification: img.frontendClassification,
        backendVerification: img.backendVerification,
        diseaseDetection: img.diseaseDetection,
        uploadedAt: img.uploadedAt
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/uploads/all
// @desc    Get all uploads (admin only)
// @access  Private/Admin
router.get('/all', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const images = await ImageRecord.find()
      .sort({ uploadedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'name email')
      .select('-filePath');

    const total = await ImageRecord.countDocuments();

    res.json({
      images: images.map(img => ({
        id: img._id,
        userId: img.userId._id,
        userName: img.userId.name,
        userEmail: img.userId.email,
        filename: img.filename,
        originalName: img.originalName,
        filePath: `/uploads/${img.filename}`,
        fileSize: img.fileSize,
        status: img.status,
        frontendClassification: img.frontendClassification,
        backendVerification: img.backendVerification,
        diseaseDetection: img.diseaseDetection,
        uploadedAt: img.uploadedAt
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all uploads error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

