const multer = require('multer');
const { cloudinary } = require('../config/env');

const storage = multer.memoryStorage();
const upload = multer({ storage });

async function uploadImage(buffer, filename) {
  if (!buffer) return null;

  if (cloudinary.cloudName && cloudinary.apiKey && cloudinary.apiSecret) {
    const { v2: cloudinaryClient } = require('cloudinary');
    cloudinaryClient.config({
      cloud_name: cloudinary.cloudName,
      api_key: cloudinary.apiKey,
      api_secret: cloudinary.apiSecret
    });

    return new Promise((resolve, reject) => {
      const stream = cloudinaryClient.uploader.upload_stream(
        { folder: 'sarvi/menu', public_id: filename },
        (error, result) => {
          if (error) return reject(error);
          return resolve(result.secure_url);
        }
      );
      stream.end(buffer);
    });
  }

  return `https://images.unsplash.com/${filename}?auto=format&fit=crop&w=900&q=80`;
}

module.exports = { upload, uploadImage };
