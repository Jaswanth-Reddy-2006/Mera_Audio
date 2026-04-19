# 🎙️ Mera Audio - Advanced Text-to-Speech Platform

A full-stack web application for converting text to speech with support for 60+ diverse voices and custom voice cloning capabilities using AI-powered voice synthesis.

## ✨ Features

### 🗣️ Preset Voices (60+ Diverse Options)
- **23 Male Voices** - Various accents and tones
- **23 Female Voices** - Multiple languages and speaking styles
- **15 Other Voices** - Non-gender-specific and special variants
- Powered by **edge-tts** library with enterprise-grade voice quality
- Instant audio generation (<1 second)

### 🎤 Custom Voice Cloning
- Record your voice directly in the browser
- Generate speech in your custom voice using **Coqui TTS (XTTS v2)**
- Zero-shot voice cloning with AI voice synthesis
- Support for any audio format (WebM, MP3, WAV, etc.)
- Automatic audio format conversion and validation  


### 🎯 Key Capabilities
- Real-time text-to-speech conversion
- Multi-language support
- Bulk audio generation
- Audio file download and playback
- Voice management (upload, list, delete)
- Async job queue for voice cloning
- RESTful API backend
- Responsive React frontend with Tailwind CSS

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and npm
- **Python** 3.8+
- **FFmpeg** (for audio format conversion)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Jaswanth-Reddy-2006/Mera_Audio.git
   cd Mera_Audio
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Python dependencies**
   ```bash
   pip install edge-tts>=7.2.8 TTS torch torchaudio librosa soundfile
   ```

4. **Install FFmpeg**
   - **Windows**: `winget install ffmpeg`
   - **macOS**: `brew install ffmpeg`
   - **Linux**: `sudo apt-get install ffmpeg`

5. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

**Terminal 1 - Start Backend (Port 5000)**
```bash
cd backend
npm start
```

**Terminal 2 - Start Frontend (Port 3001)**
```bash
cd frontend
npm run dev
```

Access the application at **http://localhost:3001**

## 📚 Project Structure

```
Mera_Audio/
├── backend/
│   ├── server.js              # Express server entry point
│   ├── package.json           # Node dependencies
│   ├── tts_cloning_service.py # Python voice cloning service
│   ├── tts_service.py         # Edge-TTS service wrapper
│   ├── controllers/
│   │   └── ttsController.js   # TTS business logic
│   ├── routes/
│   │   ├── audioRoutes.js     # Audio generation endpoints
│   │   ├── ttsRoutes.js       # TTS conversion endpoints
│   │   └── voiceRoutes.js     # Custom voice management
│   ├── utils/
│   │   ├── ttsEngine.js       # TTS engine dispatcher
│   │   └── voiceCloningQueue.js # Async job queue
│   ├── custom_voices/         # Stored custom voice files
│   └── uploads/               # Generated audio files
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Main application component
│   │   ├── main.jsx          # React entry point
│   │   ├── index.css         # Global styles
│   │   ├── components/
│   │   │   ├── AudioPlayer.jsx       # Audio playback
│   │   │   ├── Header.jsx            # Header component
│   │   │   ├── ScriptForm.jsx        # Form for text input
│   │   │   ├── BulkConverter.jsx     # Bulk generation
│   │   │   ├── SimpleBulkConverter.jsx # Main UI
│   │   │   └── VoiceRecorder.jsx     # Voice recording
│   │   └── pages/             # Page components
│   ├── vite.config.js        # Vite configuration
│   ├── tailwind.config.js    # Tailwind CSS config
│   └── package.json          # Frontend dependencies
├── README.md                  # This file
└── install.sh/install.bat    # Installation scripts
```

## 🔌 API Endpoints

### Text-to-Speech Conversion
- **POST** `/api/tts/convert` - Convert text to speech
  - Body: `{ text: string, voiceId: string }`
  - Returns: `{ downloadUrl: string, fileSize: number }` or `{ jobId: string }` (for custom voices)

### Voice Management
- **POST** `/api/voices/upload` - Upload custom voice recording
- **GET** `/api/voices/list` - List all custom voices
- **DELETE** `/api/voices/:voiceId` - Delete custom voice
- **GET** `/api/tts/voices` - Get all available preset voices

### Job Status
- **GET** `/api/tts/jobs/:jobId` - Check voice cloning job status
- **GET** `/api/tts/queue-status` - Get job queue status

### Health
- **GET** `/api/health` - Server health check

## 🎛️ Technology Stack

### Backend
- **Express.js** - Web server framework
- **Node.js** - JavaScript runtime
- **edge-tts** - Microsoft Edge TTS engine (322+ voices)
- **Coqui TTS** - Open-source voice cloning (XTTS v2 model)
- **Python** - Backend voice processing
- **FFmpeg** - Audio format conversion
- **Multer** - File upload handling
- **UUID** - Unique file identification

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **react-icons** - Icon library
- **MediaRecorder API** - Browser voice recording

### ML/AI
- **PyTorch** - Deep learning framework (CPU version)
- **librosa** - Audio processing
- **soundfile** - Audio file I/O

## 🎤 How Custom Voice Cloning Works

1. **Recording Phase**
   - User records 10-30 seconds of voice in browser
   - MediaRecorder captures audio in WebM format
   - Audio is uploaded to backend

2. **Conversion Phase**
   - Backend converts WebM → WAV (16kHz mono PCM)
   - Uses FFmpeg for format conversion
   - Librosa as fallback for audio resampling

3. **Cloning Phase**
   - Coqui TTS XTTS v2 model loaded (downloads ~1.87GB first time)
   - Model processes reference audio + text
   - Generates speech in user's custom voice
   - Audio saved as MP3 to `/uploads/`

4. **Delivery Phase**
   - Job status tracked in queue
   - Frontend polls for completion
   - Audio player displays when ready
   - First voice: 2-5 minutes (model download)
   - Subsequent voices: 30-60 seconds

## ⚙️ Configuration

### Backend Environment Variables
Create a `.env` file in the `backend` directory:
```env
PORT=5000
NODE_ENV=development
PYTHON_EXECUTABLE=python
```

### Frontend Configuration
Vite configuration for development server is set to port 3001.

## 📊 Performance Notes

- **Preset Voices** (edge-tts): <1 second
- **Custom Voice Cloning**: 
  - First time: 2-5 minutes (includes 1.87GB model download)
  - Subsequent: 30-60 seconds
- **Audio Format Conversion**: <5 seconds
- **Job Queue**: Handles 1 concurrent cloning operation

## 🛠️ Troubleshooting

### Backend won't start
```bash
# Kill any existing node processes
taskkill /F /IM node.exe
# Restart
npm start
```

### FFmpeg not found
```bash
# Install FFmpeg
winget install ffmpeg  # Windows
brew install ffmpeg    # macOS
sudo apt-get install ffmpeg  # Linux
```

### Voice cloning fails
- Ensure FFmpeg is installed
- Check Python dependencies: `pip list | grep -E "torch|TTS|librosa"`
- Verify reference audio is valid WAV format
- Check `/uploads/` and `/custom_voices/` directories exist

### Audio format errors
- Frontend detects actual format automatically
- Supported formats: WebM, MP3, WAV, OGG, FLAC
- Backend converts to 16kHz mono WAV before processing

## 📝 Usage Examples

### Generate Audio with Preset Voice
```bash
curl -X POST http://localhost:5000/api/tts/convert \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello World","voiceId":"en-m1"}'
```

### Upload Custom Voice
```bash
curl -X POST http://localhost:5000/api/voices/upload \
  -F "voice=@recording.wav" \
  -F "voiceName=My Custom Voice"
```

### Get All Voices
```bash
curl http://localhost:5000/api/tts/voices
```

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs and issues
- Suggest new features
- Submit pull requests
- Improve documentation

## 📄 License

This project is licensed under the ISC License - see LICENSE file for details.

## 👨‍💻 Author

**Jaswanth Reddy**

## 🙏 Acknowledgments

- **Microsoft Edge TTS** - Enterprise voice synthesis
- **Coqui TTS** - Open-source voice cloning
- **React & Vite** - Modern web development
- **Tailwind CSS** - Utility-first styling

## 📞 Support

For issues, questions, or feature requests, please open an issue on GitHub:
https://github.com/Jaswanth-Reddy-2006/Mera_Audio/issues

---

**Happy Talking! 🎙️✨**
- `m1` - Male Voice 2

### Speech Rates
- `slow` - 120 words per minute
- `normal` - 150 words per minute
- `fast` - 200 words per minute

## 🐛 Troubleshooting

### "espeak-ng is not installed"
- Install espeak-ng using the commands above
- Verify: `espeak-ng --version`

### "FFmpeg not found"
- Install FFmpeg using the commands above
- Verify: `ffmpeg -version`

### Port already in use
- Backend uses port 5000, Frontend uses port 3000
- Change ports in `.env` (backend) or `vite.config.js` (frontend)

### Audio generation is slow
- First conversion takes longer due to file processing
- Subsequent conversions are faster
- Check your CPU load

### CORS errors
- Make sure backend is running on port 5000
- Frontend proxy is configured in `vite.config.js`

## 🚀 Production Deployment

### Build Frontend
```bash
cd frontend
npm run build
# Output: dist/ folder
```

### Deploy Backend
```bash
# Copy backend folder to your server
# Install dependencies
npm install --production
# Start with: npm start
```

### Environment
Set `NODE_ENV=production` for optimized backend performance

## 📝 Features Coming Soon

- 🎬 Video upload and automatic audio sync
- 📊 Audio history database
- 👥 User authentication and accounts
- 🎙️ Custom voice training
- 🌍 Multi-language support
- 📱 Mobile app
- 🎵 Background music mixing

## 💡 Tips for Best Results

1. **Use clear, simple language** - Easier for TTS to pronounce
2. **Short paragraphs** - Better audio quality
3. **Avoid special characters** - May cause pronunciation issues
4. **Test different voices** - Find what works best for you
5. **Use punctuation** - Helps with natural pauses

## 📄 License

MIT License - Feel free to use and modify

## 🤝 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Verify all prerequisites are installed
3. Check console logs for error messages
4. Make sure both backend and frontend are running

## 🎯 Next Steps

1. Start with the MVP (current version)
2. Add video upload feature (Phase 2)
3. Implement automatic speech recognition (Phase 3)
4. Add user authentication (Phase 4)
5. Deploy to cloud platform

---

**Made with ❤️ for content creators worldwide**

🎙️ Mera Audio © 2024
