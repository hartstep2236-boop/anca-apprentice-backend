const express = require('express');
const fs = require('fs');
const multer = require('multer');
const path = require('path');
const { listImages, uploadImage, deleteImage } = require('../controllers/imageController');

const router = express.Router();
const uploadDir = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${timestamp}-${safeName}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = /\.(png|jpe?g|webp)$/i;
    cb(null, allowed.test(path.extname(file.originalname)));
  },
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

router.get('/images', listImages);
router.post('/images', upload.single('image'), uploadImage);
router.delete('/images', deleteImage);

module.exports = router;
