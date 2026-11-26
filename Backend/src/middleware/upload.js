const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cloudinary = require('../config/cloudinary');

// Ensure local uploads directory exists as fallback
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer disk storage for temporary staging
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  // Allow documents (PDF, DOCX, PPTX), images, and text
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'image/jpeg',
    'image/png',
    'image/webp',
    'text/plain'
  ];

  if (allowedTypes.includes(file.mimetype) || file.originalname.match(/\.(pdf|docx|doc|pptx|ppt|txt|png|jpg|jpeg)$/i)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Only PDF, Word, PowerPoint, Text, and Images are allowed.'));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max
  fileFilter
});

/**
 * Uploads local file to Cloudinary if configured, or returns local URL
 */
async function uploadToCloudinaryOrLocal(filePath, originalFilename) {
  try {
    if (process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
      const result = await cloudinary.uploader.upload(filePath, {
        resource_type: 'auto',
        folder: process.env.CLOUDINARY_FOLDER || 'unilearn/resources',
        public_id: `${path.parse(originalFilename).name}-${Date.now()}`
      });
      // Clean up local temp file
      try {
        fs.unlinkSync(filePath);
      } catch (e) {}
      return {
        url: result.secure_url,
        publicId: result.public_id,
        format: result.format,
        bytes: result.bytes
      };
    }
  } catch (error) {
    console.warn('Cloudinary upload error, using local fallback:', error.message);
  }

  // Fallback to local server path
  const filename = path.basename(filePath);
  return {
    url: `/uploads/${filename}`,
    publicId: filename,
    format: path.extname(filename).replace('.', ''),
    bytes: fs.statSync(filePath).size
  };
}

module.exports = {
  upload,
  uploadToCloudinaryOrLocal
};
