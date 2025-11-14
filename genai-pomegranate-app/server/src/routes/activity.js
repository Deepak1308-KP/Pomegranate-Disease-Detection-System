const express = require('express');
const ActivityLog = require('../models/ActivityLog');
const { verifyToken, requireAdmin } = require('../utils/verifyToken');

const router = express.Router();

// @route   GET /api/activity
// @desc    Get user's activity log
// @access  Private
router.get('/', verifyToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // Regular users can only see their own activity
    const query = { userId: req.user._id };

    // Admin can see all activity
    if (req.user.role === 'admin' && req.query.all === 'true') {
      delete query.userId;
    }

    const activities = await ActivityLog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'name email')
      .select('-__v');

    const total = await ActivityLog.countDocuments(query);

    res.json({
      activities: activities.map(activity => ({
        id: activity._id,
        userId: activity.userId._id,
        userName: activity.userId.name,
        action: activity.action,
        details: activity.details,
        ipAddress: activity.ipAddress,
        createdAt: activity.createdAt
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Activity log error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

