import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bodyParser from 'body-parser';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

// Import routes
import ttsRoutes from './routes/ttsRoutes.js';
import audioRoutes from './routes/audioRoutes.js';
import voiceRoutes from './routes/voiceRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Ensure uploads directory exists
if (!fs.existsSync(join(__dirname, 'uploads'))) {
  fs.mkdirSync(join(__dirname, 'uploads'), { recursive: true });
}

// Static files
app.use('/uploads', express.static('uploads'));
app.use('/custom_voices', express.static('custom_voices'));

// Routes
app.use('/api/tts', ttsRoutes);
app.use('/api/audio', audioRoutes);
app.use('/api/voices', voiceRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🎙️  Mera Audio Server running on http://localhost:${PORT}`);
  console.log(`📝 API Health: http://localhost:${PORT}/api/health`);
});
