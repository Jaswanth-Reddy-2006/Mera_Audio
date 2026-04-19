import express from 'express';
import {
  convertText,
  getVoices,
  getAudioInfo,
  deleteAudio,
  getVoicesBycat,
  getVoiceStatsEndpoint,
  batchConvert,
  getJobStatus,
  getQueueStatus,
} from '../controllers/ttsController.js';

const router = express.Router();

// TTS conversion endpoint
router.post('/convert', convertText);

// Batch conversion (multiple voices at once)
router.post('/batch-convert', batchConvert);

// Get available voices
router.get('/voices', getVoices);

// Get voices by category
router.get('/voices/category/:category', getVoicesBycat);

// Get voice statistics
router.get('/voice-stats', getVoiceStatsEndpoint);

// Get audio file info
router.get('/audio/:fileId', getAudioInfo);

// Delete audio file
router.delete('/audio/:fileId', deleteAudio);

// Voice cloning job status
router.get('/jobs/:jobId', getJobStatus);

// Queue status
router.get('/queue-status', getQueueStatus);

export default router;
