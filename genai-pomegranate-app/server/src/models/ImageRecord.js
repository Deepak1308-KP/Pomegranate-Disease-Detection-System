const mongoose = require('mongoose');

const imageRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  // Frontend classification results
  frontendClassification: {
    isPomegranate: {
      type: Boolean,
      required: true
    },
    confidence: {
      type: Number,
      required: true
    },
    predictions: [{
      className: String,
      probability: Number
    }]
  },
  // Backend verification (if enabled)
  backendVerification: {
    verified: {
      type: Boolean,
      default: false
    },
    confidence: Number,
    predictions: [{
      className: String,
      probability: Number
    }],
    verifiedAt: Date
  },
  // Status: verified, rejected, needs_review
  status: {
    type: String,
    enum: ['verified', 'rejected', 'needs_review'],
    default: 'needs_review'
  },
  // Disease detection results (if applicable)
  diseaseDetection: {
    detected: Boolean,
    disease: String,
    confidence: Number,
    symptoms: [String],
    severity: String,
    treatment: String
  },
  // Admin can manually update status
  manualReview: {
    reviewed: Boolean,
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewedAt: Date,
    notes: String
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
imageRecordSchema.index({ userId: 1, uploadedAt: -1 });
imageRecordSchema.index({ status: 1 });
imageRecordSchema.index({ uploadedAt: -1 });

module.exports = mongoose.model('ImageRecord', imageRecordSchema);

