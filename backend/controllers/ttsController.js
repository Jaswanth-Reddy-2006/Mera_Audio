import {
  convertTextToSpeech,
  AVAILABLE_VOICES,
  VOICES_BY_CATEGORY,
  SPEECH_RATES,
  getAudioStats,
  deleteAudioFile,
  batchConvertText,
  getVoicesByCategory,
  getVoiceStats,
} from '../utils/ttsEngine.js';
import { voiceCloningQueue } from '../utils/voiceCloningQueue.js';
import { readFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const BACKEND_DIR = dirname(__dirname);
const VOICES_DB = join(BACKEND_DIR, 'voices_db.json');

// Load custom voices
const loadCustomVoices = async () => {
  try {
    if (fs.existsSync(VOICES_DB)) {
      const data = await readFile(VOICES_DB, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error loading custom voices:', err);
  }
  return { customVoices: [] };
};

/**
 * Convert text to speech
 * POST /api/tts/convert
 */
export async function convertText(req, res) {
  try {
    const { text, voice, voiceId, rate = 'normal', pitch = 50 } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const speechRate = SPEECH_RATES[rate] || SPEECH_RATES.normal;

    console.log(`Converting text (${text.length} chars) with voice: ${voiceId || voice || 'default'}`);

    const result = await convertTextToSpeech(text, {
      voiceId: voiceId || voice || 'en-US-GuyNeural',
      rate: speechRate,
      pitch: parseInt(pitch),
    });

    // Return the result directly without wrapping
    res.json({
      ...result,
      success: true,
    });
  } catch (error) {
    console.error('Convert Text Error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get available voices organized by category
 * GET /api/tts/voices
 */
export async function getVoices(req, res) {
  try {
    const db = await loadCustomVoices();
    const customVoices = db.customVoices || [];

    res.json({
      success: true,
      totalVoices: AVAILABLE_VOICES.length + customVoices.length,
      voices: AVAILABLE_VOICES,
      customVoices: customVoices,
      categories: {
        male: VOICES_BY_CATEGORY.male,
        female: VOICES_BY_CATEGORY.female,
        others: VOICES_BY_CATEGORY.others,
        all: VOICES_BY_CATEGORY.all,
      },
      stats: {
        maleCount: VOICES_BY_CATEGORY.male.length,
        femaleCount: VOICES_BY_CATEGORY.female.length,
        othersCount: VOICES_BY_CATEGORY.others.length,
        customCount: customVoices.length,
      },
      rates: Object.keys(SPEECH_RATES),
    });
  } catch (error) {
    console.error('Error fetching voices:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get audio file info
 * GET /api/tts/audio/:fileId
 */
export async function getAudioInfo(req, res) {
  try {
    const { fileId } = req.params;
    const stats = await getAudioStats(fileId);
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Delete audio file
 * DELETE /api/tts/audio/:fileId
 */
export async function deleteAudio(req, res) {
  try {
    const { fileId } = req.params;
    const deleted = await deleteAudioFile(fileId);

    if (deleted) {
      res.json({
        success: true,
        message: 'Audio file deleted successfully',
      });
    } else {
      res.status(404).json({
        success: false,
        error: 'File not found',
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get voices by category
 * GET /api/tts/voices/category/:category
 */
export function getVoicesBycat(req, res) {
  try {
    const { category } = req.params;
    const voices = getVoicesByCategory(category);
    res.json({
      success: true,
      category,
      count: voices.length,
      voices,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get voice statistics
 * GET /api/tts/voice-stats
 */
export function getVoiceStatsEndpoint(req, res) {
  try {
    const stats = getVoiceStats();
    res.json({
      success: true,
      stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Batch convert text to multiple voices
 * POST /api/tts/batch-convert
 */
export async function batchConvert(req, res) {
  try {
    const { text, voiceIds = [] } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    if (text.length > 5000) {
      return res.status(400).json({ error: 'Text is too long (max 5000 characters)' });
    }

    console.log(`Batch converting text with ${voiceIds.length || 10} voices...`);

    const results = await batchConvertText(text, voiceIds);

    res.json({
      success: true,
      message: `Audio generated for ${results.length} voices`,
      count: results.length,
      data: results,
    });
  } catch (error) {
    console.error('Batch Convert Error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get voice cloning job status
 * GET /api/tts/jobs/:jobId
 */
export function getJobStatus(req, res) {
  try {
    const { jobId } = req.params;
    const status = voiceCloningQueue.getJobStatus(jobId);
    
    res.json({
      success: true,
      data: status,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get overall queue status
 * GET /api/tts/queue-status
 */
export function getQueueStatus(req, res) {
  try {
    const status = voiceCloningQueue.getQueueStatus();
    
    res.json({
      success: true,
      data: status,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}
