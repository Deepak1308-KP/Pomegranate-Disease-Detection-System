const express = require('express');
const fs = require('fs-extra');
const path = require('path');
const ImageRecord = require('../models/ImageRecord');
const ActivityLog = require('../models/ActivityLog');
const { verifyToken, requireAdmin } = require('../utils/verifyToken');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(verifyToken);
router.use(requireAdmin);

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

// @route   GET /api/admin/stats
// @desc    Get admin dashboard statistics
// @access  Private/Admin
router.get('/stats', async (req, res) => {
  try {
    const totalImages = await ImageRecord.countDocuments();
    const verifiedImages = await ImageRecord.countDocuments({ status: 'verified' });
    const rejectedImages = await ImageRecord.countDocuments({ status: 'rejected' });
    const needsReviewImages = await ImageRecord.countDocuments({ status: 'needs_review' });
    
    const recentUploads = await ImageRecord.find()
      .sort({ uploadedAt: -1 })
      .limit(20)
      .populate('userId', 'name email')
      .select('-filePath');

    const diseaseDetectedCount = await ImageRecord.countDocuments({
      'diseaseDetection.detected': true
    });

    res.json({
      stats: {
        totalImages,
        verifiedImages,
        rejectedImages,
        needsReviewImages,
        diseaseDetectedCount,
        verificationRate: totalImages > 0 ? (verifiedImages / totalImages * 100).toFixed(2) : 0
      },
      recentUploads: recentUploads.map(img => ({
        id: img._id,
        userId: img.userId._id,
        userName: img.userId.name,
        userEmail: img.userId.email,
        filename: img.filename,
        originalName: img.originalName,
        filePath: `/uploads/${img.filename}`,
        status: img.status,
        diseaseDetection: img.diseaseDetection,
        uploadedAt: img.uploadedAt
      }))
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PATCH /api/admin/review/:id
// @desc    Update image classification status (manual review)
// @access  Private/Admin
router.patch('/review/:id', async (req, res) => {
  try {
    const { status, notes } = req.body;
    const { id } = req.params;

    if (!status || !['verified', 'rejected', 'needs_review'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be: verified, rejected, or needs_review' });
    }

    const imageRecord = await ImageRecord.findById(id);
    if (!imageRecord) {
      return res.status(404).json({ message: 'Image record not found' });
    }

    const oldStatus = imageRecord.status;

    imageRecord.status = status;
    imageRecord.manualReview = {
      reviewed: true,
      reviewedBy: req.user._id,
      reviewedAt: new Date(),
      notes: notes || ''
    };

    await imageRecord.save();

    // Log activity
    await logActivity(
      req.user._id,
      'admin_reviewed_image',
      {
        imageId: id,
        oldStatus,
        newStatus: status,
        notes
      },
      req
    );

    res.json({
      message: 'Image status updated successfully',
      imageRecord: {
        id: imageRecord._id,
        status: imageRecord.status,
        manualReview: imageRecord.manualReview
      }
    });
  } catch (error) {
    console.error('Review update error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/admin/image/:id
// @desc    Delete image record and file
// @access  Private/Admin
router.delete('/image/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const imageRecord = await ImageRecord.findById(id);
    if (!imageRecord) {
      return res.status(404).json({ message: 'Image record not found' });
    }

    // Delete physical file
    try {
      const filePath = path.join(__dirname, '../../uploads', imageRecord.filename);
      if (await fs.pathExists(filePath)) {
        await fs.remove(filePath);
      }
    } catch (fileError) {
      console.error('Error deleting file:', fileError);
      // Continue even if file deletion fails
    }

    // Delete record
    await ImageRecord.findByIdAndDelete(id);

    // Log activity
    await logActivity(
      req.user._id,
      'admin_deleted_image',
      {
        imageId: id,
        filename: imageRecord.filename
      },
      req
    );

    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

