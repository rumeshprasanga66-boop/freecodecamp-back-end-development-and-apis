const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('node:path');

const upload = multer({ storage: multer.memoryStorage() });

function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.static(path.join(__dirname, 'public')));

  app.post('/api/fileanalyse', upload.single('upfile'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded under field "upfile"' });
    }
    return res.json({
      name: req.file.originalname,
      type: req.file.mimetype,
      size: req.file.size,
    });
  });

  return app;
}

module.exports = { createApp };
