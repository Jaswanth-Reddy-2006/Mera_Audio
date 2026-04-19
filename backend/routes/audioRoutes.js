import express from 'express';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const UPLOADS_DIR = join(__dirname, '../uploads');

/**
 * Get audio file
 * GET /api/audio/:fileId
 */
router.get('/:fileId', (req, res) => {
  try {
    const { fileId } = req.params;
    const filePath = join(UPLOADS_DIR, `${fileId}.mp3`);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Audio file not found' });
    }

    res.download(filePath, `${fileId}.mp3`);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
