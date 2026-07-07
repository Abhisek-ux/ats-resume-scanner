const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { createWorker } = require('tesseract.js');
const dotenv = require('dotenv');
const { calculateAtsScore } = require('./utils/atsScore');
const ScanReport = require('./models/ScanReport');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ats-scanner';

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const allowedExtensions = new Set([
  '.pdf', '.docx', '.doc', '.txt', '.md', '.rtf',
  '.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.tif', '.tiff'
]);
const allowedMimeTypes = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'text/plain',
  'text/markdown',
  'text/rtf',
  'image/png',
  'image/jpeg',
  'image/gif',
  'image/bmp',
  'image/webp',
  'image/tiff',
  'image/tif'
]);

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    const isAllowed = allowedExtensions.has(ext) || allowedMimeTypes.has(mime) || mime.startsWith('image/');
    if (isAllowed) cb(null, true);
    else cb(new Error('Only PDF, Word, text, and image files are supported'));
  }
});

async function extractText(filePath, fileName) {
  const ext = path.extname(fileName).toLowerCase();

  if (['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.tif', '.tiff'].includes(ext)) {
    const worker = await createWorker('eng');
    try {
      const { data: { text } } = await worker.recognize(filePath);
      return text;
    } finally {
      await worker.terminate();
    }
  }

  if (ext === '.pdf') {
    const data = await pdfParse(filePath);
    return data.text || '';
  }

  if (ext === '.docx') {
    const { value } = await mammoth.extractRawText({ path: filePath });
    return value;
  }

  if (ext === '.doc') {
    throw new Error('Legacy .doc files are not supported. Please upload .docx, PDF, image, or text files instead.');
  }

  if (['.txt', '.md', '.rtf'].includes(ext)) {
    return fs.readFileSync(filePath, 'utf8');
  }

  throw new Error(`Unsupported file type: ${ext || 'unknown'}`);
}

mongoose.connect(mongoUri)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'ATS scanner backend is running' });
});

app.get('/api/history', async (_req, res) => {
  try {
    const history = await ScanReport.find().sort({ createdAt: -1 }).limit(10);
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load history.' });
  }
});

app.post('/api/scan', (req, res, next) => {
  upload.array('resumes', 10)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || 'Upload failed.' });
    }
    next();
  });
}, async (req, res) => {
  try {
    const { jobDescription } = req.body;
    const files = req.files || [];

    if (!files.length) {
      return res.status(400).json({ message: 'Please upload at least one resume file.' });
    }

    const results = [];
    for (const file of files) {
      const text = await extractText(file.path, file.originalname);
      const analysis = calculateAtsScore(text, jobDescription || '');
      results.push({
        fileName: file.originalname,
        score: analysis.score,
        matchedKeywords: analysis.matchedKeywords,
        missingKeywords: analysis.missingKeywords,
        summary: analysis.summary,
        issues: analysis.issues
      });
    }

    const report = await ScanReport.create({ jobDescription, results });

    res.json({ success: true, jobDescription, results, reportId: report._id });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to scan resumes.' });
  }
});

function startServer(portToUse) {
  const server = app.listen(portToUse, () => {
    console.log(`ATS scanner backend running on port ${portToUse}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      const nextPort = portToUse + 1;
      console.warn(`Port ${portToUse} is busy. Trying ${nextPort} instead.`);
      startServer(nextPort);
    } else {
      console.error('Server failed to start:', error);
      process.exit(1);
    }
  });
}

startServer(port);
