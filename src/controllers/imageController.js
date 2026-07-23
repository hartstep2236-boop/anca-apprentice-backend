const path = require('path');
const fs = require('fs/promises');

const uploadDir = path.join(__dirname, '..', '..', 'uploads');

async function ensureUploadDir() {
  await fs.mkdir(uploadDir, { recursive: true });
}

async function listImages(req, res) {
  try {
    await ensureUploadDir();
    const files = await fs.readdir(uploadDir);
    const imageFiles = files.filter((file) => /\.(png|jpe?g|webp)$/i.test(file));
    const data = imageFiles.map((file) => ({
      filename: file,
      url: `/uploads/${file}`,
    }));
    res.json({ success: true, data });
  } catch (error) {
    console.error('[IMAGES] listImages error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function uploadImage(req, res) {
  try {
    await ensureUploadDir();
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No image uploaded' });
    }
    res.status(201).json({
      success: true,
      data: {
        filename: req.file.filename,
        url: `/uploads/${req.file.filename}`,
      },
    });
  } catch (error) {
    console.error('[IMAGES] uploadImage error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function deleteImage(req, res) {
  try {
    await ensureUploadDir();
    const { filename } = req.query;
    if (!filename) {
      return res.status(400).json({ success: false, error: 'filename is required' });
    }
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return res.status(400).json({ success: false, error: 'Invalid filename' });
    }
    const filePath = path.join(uploadDir, filename);
    await fs.unlink(filePath);
    res.json({ success: true, data: { filename } });
  } catch (error) {
    console.error('[IMAGES] deleteImage error:', error);
    if (error.code === 'ENOENT') {
      return res.status(404).json({ success: false, error: 'Image not found' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
}

module.exports = {
  listImages,
  uploadImage,
  deleteImage,
};
