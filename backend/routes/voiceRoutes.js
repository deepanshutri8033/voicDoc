import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { transcribe, extract, processVoice, getVoiceRecord } from '../controllers/voiceController.js';
import auth from '../middleware/auth.js';
import fs from 'fs';

const router = express.Router();

// Request tracing middleware
router.use((req, res, next) => {
  console.log(`[Voice Route] 📥 ${req.method} ${req.originalUrl}`);
  next();
});

// Get absolute path for uploads directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '..', 'uploads', 'audio');

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for audio file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `voice-${uniqueSuffix}${path.extname(file.originalname) || '.webm'}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB limit
  fileFilter: (req, file, cb) => {
    // Accept any audio type from browser MediaRecorder
    if (file.mimetype.startsWith('audio/') || file.originalname.match(/\.(wav|mp3|webm|ogg|m4a|mp4|weba)$/i)) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'), false);
    }
  },
});

// All routes require authentication
router.use(auth);

// @route   POST /api/voice/transcribe — audio → Whisper → transcript
router.post('/transcribe', upload.single('audio'), transcribe);

// @route   POST /api/voice/extract — transcript → GPT → structured data
router.post('/extract', extract);

// @route   POST /api/voice/process — full pipeline: audio → Whisper → GPT → store
router.post('/process', upload.single('audio'), processVoice);

// @route   GET /api/voice/:id
router.get('/:id', getVoiceRecord);

export default router;
