// AWS S3 Upload Utility (Optional - for production)
// Uncomment and configure if using AWS S3

/*
const AWS = require('aws-sdk');
const fs = require('fs-extra');
const path = require('path');

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1'
});

const uploadToS3 = async (filePath, filename) => {
  try {
    const fileContent = fs.readFileSync(filePath);
    
    const params = {
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: `pomegranate-images/${filename}`,
      Body: fileContent,
      ContentType: 'image/jpeg',
      ACL: 'public-read'
    };

    const result = await s3.upload(params).promise();
    
    return {
      success: true,
      url: result.Location,
      key: result.Key
    };
  } catch (error) {
    console.error('S3 upload error:', error);
    throw error;
  }
};

const deleteFromS3 = async (key) => {
  try {
    const params = {
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key
    };

    await s3.deleteObject(params).promise();
    return { success: true };
  } catch (error) {
    console.error('S3 delete error:', error);
    throw error;
  }
};

module.exports = { uploadToS3, deleteFromS3 };
*/

// Placeholder for now (using local storage)
const uploadToS3 = async (filePath, filename) => {
  return { success: false, message: 'S3 not configured. Using local storage.' };
};

const deleteFromS3 = async (key) => {
  return { success: false, message: 'S3 not configured.' };
};

module.exports = { uploadToS3, deleteFromS3 };

