import express from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';
import fsSynced from 'fs';
import { execSync } from 'child_process';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const BACKEND_DIR = dirname(__dirname);
const CUSTOM_VOICES_DIR = join(BACKEND_DIR, 'custom_voices');
const VOICES_DB = join(BACKEND_DIR, 'voices_db.json');
const TEMP_UPLOAD_DIR = join(BACKEND_DIR, 'temp_uploads');

// Ensure directories exist
[CUSTOM_VOICES_DIR, TEMP_UPLOAD_DIR].forEach(dir => {
  if (!fsSynced.existsSync(dir)) {
    fsSynced.mkdirSync(dir, { recursive: true });
  }
});

// Configure multer for audio uploads (temporary storage)
const storage = multer.diskStorage({
  destination: TEMP_UPLOAD_DIR,
  filename: (req, file, cb) => {
    const tempId = `temp_${uuidv4()}_${Date.now()}`;
    cb(null, tempId);
  },
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
});

// Load voices database
const loadVoicesDB = async () => {
  try {
    if (fsSynced.existsSync(VOICES_DB)) {
      const data = await fs.readFile(VOICES_DB, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error loading voices DB:', err);
  }
  return { customVoices: [] };
};

// Save voices database
const saveVoicesDB = async (data) => {
  try {
    await fs.writeFile(VOICES_DB, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving voices DB:', err);
  }
};

// POST /api/voices/upload - Upload custom voice
router.post('/upload', upload.single('audio'), async (req, res) => {
  const tempFile = req.file?.path;
  
  try {
    const { voiceName } = req.body;

    if (!voiceName || voiceName.trim().length === 0) {
      if (tempFile && fsSynced.existsSync(tempFile)) await fs.unlink(tempFile);
      return res.status(400).json({ error: 'Voice name is required' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Audio file is required' });
    }

    // Determine if conversion is needed
    const tempFilePath = tempFile;
    const originalMimetype = req.file.mimetype;
    const finalFilename = `voice_${uuidv4()}.wav`;
    const finalFilePath = join(CUSTOM_VOICES_DIR, finalFilename);

    console.log(`\n📥 Received audio upload:`);
    console.log(`   File: ${req.file.originalname}`);
    console.log(`   MIME: ${originalMimetype}`);
    console.log(`   Size: ${req.file.size} bytes`);

    // Convert to WAV if needed
    if (originalMimetype !== 'audio/wav' && originalMimetype !== 'audio/x-wav') {
      console.log(`\n🔄 Converting to WAV format...`);
      try {
        // Use ffmpeg to convert to WAV (16kHz, mono, PCM)
        execSync(`ffmpeg -i "${tempFilePath}" -acodec pcm_s16le -ar 16000 -ac 1 "${finalFilePath}" -y`, {
          stdio: 'pipe',
          timeout: 60000, // 60 seconds timeout
        });
        console.log(`✅ Converted to WAV: ${finalFilename}`);
      } catch (ffmpegError) {
        console.error(`❌ FFmpeg conversion failed:`, ffmpegError.message);
        if (tempFile && fsSynced.existsSync(tempFile)) await fs.unlink(tempFile);
        if (fsSynced.existsSync(finalFilePath)) await fs.unlink(finalFilePath);
        
        return res.status(400).json({ 
          error: 'Failed to convert audio format. Please ensure ffmpeg is installed.',
          details: ffmpegError.message
        });
      }
    } else {
      // Already WAV, just move it
      try {
        await fs.rename(tempFilePath, finalFilePath);
        console.log(`✅ Saved WAV file: ${finalFilename}`);
      } catch (moveError) {
        console.error(`❌ Failed to move file:`, moveError.message);
        if (tempFile && fsSynced.existsSync(tempFile)) await fs.unlink(tempFile);
        
        return res.status(500).json({ 
          error: 'Failed to save audio file',
          details: moveError.message
        });
      }
    }

    // Verify final file was created and has content
    if (!fsSynced.existsSync(finalFilePath)) {
      return res.status(500).json({ error: 'Audio file was not created' });
    }

    const finalStats = fsSynced.statSync(finalFilePath);
    if (finalStats.size === 0) {
      await fs.unlink(finalFilePath);
      return res.status(400).json({ error: 'Audio file is empty' });
    }

    console.log(`📁 Final file: ${finalFilename} (${finalStats.size} bytes)\n`);

    const voiceId = `custom_${uuidv4()}`;
    const voiceData = {
      voiceId,
      voiceName: voiceName.trim(),
      audioFile: finalFilename,
      createdAt: new Date().toISOString(),
      duration: 0,
      fileSize: finalStats.size,
    };

    // Load existing voices and add new one
    const db = await loadVoicesDB();
    db.customVoices.push(voiceData);
    await saveVoicesDB(db);

    // Clean up temp file if it exists
    if (tempFile && fsSynced.existsSync(tempFile)) {
      try {
        await fs.unlink(tempFile);
      } catch (e) {
        console.log('Note: Could not delete temp file:', e.message);
      }
    }

    res.json({
      success: true,
      voice: voiceData,
      message: 'Custom voice created successfully (WAV format ready for cloning)',
    });
  } catch (err) {
    console.error('❌ Error uploading voice:', err);
    
    // Clean up on error
    if (tempFile && fsSynced.existsSync(tempFile)) {
      try {
        await fs.unlink(tempFile);
      } catch (e) {
        // Ignore cleanup errors
      }
    }
    
    res.status(500).json({ 
      error: err.message || 'Failed to upload voice',
      details: err.toString()
    });
  }
});

// GET /api/voices/list - Get all custom voices
router.get('/list', async (req, res) => {
  try {
    const db = await loadVoicesDB();
    res.json({
      success: true,
      customVoices: db.customVoices || [],
      totalCustomVoices: (db.customVoices || []).length,
    });
  } catch (err) {
    console.error('Error listing voices:', err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/voices/delete/:voiceId - Delete custom voice
router.delete('/delete/:voiceId', async (req, res) => {
  try {
    const { voiceId } = req.params;
    const db = await loadVoicesDB();

    const voiceIndex = db.customVoices.findIndex(v => v.voiceId === voiceId);
    if (voiceIndex === -1) {
      return res.status(404).json({ error: 'Voice not found' });
    }

    const voice = db.customVoices[voiceIndex];
    
    // Delete audio file
    try {
      await fs.unlink(join(CUSTOM_VOICES_DIR, voice.audioFile));
    } catch (err) {
      console.error('Error deleting audio file:', err);
    }

    // Remove from database
    db.customVoices.splice(voiceIndex, 1);
    await saveVoicesDB(db);

    res.json({ success: true, message: 'Custom voice deleted successfully' });
  } catch (err) {
    console.error('Error deleting voice:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
