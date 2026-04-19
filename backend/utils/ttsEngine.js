import { execFile } from 'child_process';
import { writeFile, unlink, readFile } from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { promisify } from 'util';
import { voiceCloningQueue } from './voiceCloningQueue.js';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const UPLOADS_DIR = join(__dirname, '../uploads');
const CUSTOM_VOICES_DIR = join(__dirname, '../custom_voices');
const TTS_SERVICE = join(__dirname, '../tts_service.py');
const VOICE_CLONING_SERVICE = join(__dirname, '../tts_cloning_service.py');
const VOICES_DB = join(__dirname, '../voices_db.json');

// 🎙️ VOICE CATEGORIES - Organized by gender and type
// Using edge-tts for 300+ real distinct voices

// MALE VOICES (20+ distinct voices)
const MALE_VOICES = [
  { id: 'en-US-GuyNeural', name: 'Guy - American Male', lang: 'en', gender: 'male', locale: 'en-US' },
  { id: 'en-US-BrianNeural', name: 'Brian - Friendly Male', lang: 'en', gender: 'male', locale: 'en-US' },
  { id: 'en-US-ChristopherNeural', name: 'Christopher - Professional Male', lang: 'en', gender: 'male', locale: 'en-US' },
  { id: 'en-US-EricNeural', name: 'Eric - Calm Male', lang: 'en', gender: 'male', locale: 'en-US' },
  { id: 'en-US-JasonNeural', name: 'Jason - US Male', lang: 'en', gender: 'male', locale: 'en-US' },
  { id: 'en-US-DavidMultilingualNeural', name: 'David - Multilingual Male', lang: 'en', gender: 'male', locale: 'en-US' },
  { id: 'en-GB-RyanNeural', name: 'Ryan - British Male', lang: 'en', gender: 'male', locale: 'en-GB' },
  { id: 'en-GB-ThomasNeural', name: 'Thomas - British Male 2', lang: 'en', gender: 'male', locale: 'en-GB' },
  { id: 'en-AU-WilliamNeural', name: 'William - Australian Male', lang: 'en', gender: 'male', locale: 'en-AU' },
  { id: 'en-AU-KenNeural', name: 'Ken - Australian Male 2', lang: 'en', gender: 'male', locale: 'en-AU' },
  { id: 'en-CA-LiamNeural', name: 'Liam - Canadian Male', lang: 'en', gender: 'male', locale: 'en-CA' },
  { id: 'en-IN-PrabhatNeural', name: 'Prabhat - Indian Male', lang: 'en', gender: 'male', locale: 'en-IN' },
  { id: 'en-IE-ConnorNeural', name: 'Connor - Irish Male', lang: 'en', gender: 'male', locale: 'en-IE' },
  { id: 'en-NZ-MitchellNeural', name: 'Mitchell - New Zealand Male', lang: 'en', gender: 'male', locale: 'en-NZ' },
  { id: 'en-SG-WayneNeural', name: 'Wayne - Singapore Male', lang: 'en', gender: 'male', locale: 'en-SG' },
  { id: 'en-US-RyanMultilingualNeural', name: 'Ryan - Multilingual Male', lang: 'en', gender: 'male', locale: 'en-US' },
  { id: 'en-US-AndrewNeural', name: 'Andrew - US Male 2', lang: 'en', gender: 'male', locale: 'en-US' },
  { id: 'en-AU-WilliamMultilingualNeural', name: 'William - Australian Multilingual', lang: 'en', gender: 'male', locale: 'en-AU' },
  { id: 'en-HK-SamNeural', name: 'Sam - Hong Kong Male', lang: 'en', gender: 'male', locale: 'en-HK' },
  { id: 'en-ZA-LukeNeural', name: 'Luke - South African Male', lang: 'en', gender: 'male', locale: 'en-ZA' },
  { id: 'pt-BR-AntonioNeural', name: 'Antonio - Brazilian Portuguese', lang: 'pt', gender: 'male', locale: 'pt-BR' },
  { id: 'es-ES-AlvaroNeural', name: 'Alvaro - Spanish Male', lang: 'es', gender: 'male', locale: 'es-ES' },
  { id: 'fr-FR-HenriNeural', name: 'Henri - French Male', lang: 'fr', gender: 'male', locale: 'fr-FR' },
];

// FEMALE VOICES (20+ distinct voices)
const FEMALE_VOICES = [
  { id: 'en-US-AriaNeural', name: 'Aria - American Female', lang: 'en', gender: 'female', locale: 'en-US' },
  { id: 'en-US-JennyNeural', name: 'Jenny - Cheerful Female', lang: 'en', gender: 'female', locale: 'en-US' },
  { id: 'en-US-AmberNeural', name: 'Amber - Warm Female', lang: 'en', gender: 'female', locale: 'en-US' },
  { id: 'en-US-AvaNeural', name: 'Ava - Energetic Female', lang: 'en', gender: 'female', locale: 'en-US' },
  { id: 'en-US-SaraNeural', name: 'Sara - Gentle Female', lang: 'en', gender: 'female', locale: 'en-US' },
  { id: 'en-US-AsherNeural', name: 'Asher - Expressive Female', lang: 'en', gender: 'female', locale: 'en-US' },
  { id: 'en-US-AriaMultilingualNeural', name: 'Aria - Multilingual Female', lang: 'en', gender: 'female', locale: 'en-US' },
  { id: 'en-GB-SoniaNeural', name: 'Sonia - British Female', lang: 'en', gender: 'female', locale: 'en-GB' },
  { id: 'en-GB-AbbiNeural', name: 'Abbi - British Female 2', lang: 'en', gender: 'female', locale: 'en-GB' },
  { id: 'en-GB-MiaNeural', name: 'Mia - British Female 3', lang: 'en', gender: 'female', locale: 'en-GB' },
  { id: 'en-AU-NatashaNeural', name: 'Natasha - Australian Female', lang: 'en', gender: 'female', locale: 'en-AU' },
  { id: 'en-AU-AnnetteNeural', name: 'Annette - Australian Female 2', lang: 'en', gender: 'female', locale: 'en-AU' },
  { id: 'en-CA-ClaraNeural', name: 'Clara - Canadian Female', lang: 'en', gender: 'female', locale: 'en-CA' },
  { id: 'en-IN-NeerjaNeural', name: 'Neerja - Indian Female', lang: 'en', gender: 'female', locale: 'en-IN' },
  { id: 'en-IE-EmilyNeural', name: 'Emily - Irish Female', lang: 'en', gender: 'female', locale: 'en-IE' },
  { id: 'en-NZ-MollyNeural', name: 'Molly - New Zealand Female', lang: 'en', gender: 'female', locale: 'en-NZ' },
  { id: 'en-SG-LunaNeural', name: 'Luna - Singapore Female', lang: 'en', gender: 'female', locale: 'en-SG' },
  { id: 'en-ZA-LeahNeural', name: 'Leah - South African Female', lang: 'en', gender: 'female', locale: 'en-ZA' },
  { id: 'en-US-EmmaNeural', name: 'Emma - US Female 2', lang: 'en', gender: 'female', locale: 'en-US' },
  { id: 'en-HK-YanNeural', name: 'Yan - Hong Kong Female', lang: 'en', gender: 'female', locale: 'en-HK' },
  { id: 'en-NG-EzinneNeural', name: 'Ezinne - Nigerian Female', lang: 'en', gender: 'female', locale: 'en-NG' },
  { id: 'en-PH-RosaNeural', name: 'Rosa - Filipino Female', lang: 'en', gender: 'female', locale: 'en-PH' },
  { id: 'pt-BR-FranciscaNeural', name: 'Francisca - Brazilian Portuguese', lang: 'pt', gender: 'female', locale: 'pt-BR' },
];

// SPECIAL/OTHER VOICES (15+ variations and accents) - NO DUPLICATES
const OTHER_VOICES = [
  { id: 'en-US-BrianMultilingualNeural', name: 'Child Boy Voice', lang: 'en', type: 'special', locale: 'en-US' },
  { id: 'en-US-AvaMultilingualNeural', name: 'Child Girl Voice', lang: 'en', type: 'special', locale: 'en-US' },
  { id: 'en-KE-ChilembaNeural', name: 'Kenyan Accent (Male)', lang: 'en', type: 'special', locale: 'en-KE' },
  { id: 'en-KE-AsiliaNeural', name: 'Kenyan Accent (Female)', lang: 'en', type: 'special', locale: 'en-KE' },
  { id: 'en-TZ-ElimuNeural', name: 'Tanzanian Accent (Male)', lang: 'en', type: 'special', locale: 'en-TZ' },
  { id: 'en-TZ-ImaniNeural', name: 'Tanzanian Accent (Female)', lang: 'en', type: 'special', locale: 'en-TZ' },
  { id: 'en-PH-JamesNeural', name: 'Filipino Accent (Male)', lang: 'en', type: 'special', locale: 'en-PH' },
  { id: 'en-NG-AbeoNeural', name: 'Nigerian Accent (Male)', lang: 'en', type: 'special', locale: 'en-NG' },
  { id: 'de-DE-ConradNeural', name: 'German Accent', lang: 'de', type: 'special', locale: 'de-DE' },
  { id: 'it-IT-IsabellaNeural', name: 'Italian Accent', lang: 'it', type: 'special', locale: 'it-IT' },
  { id: 'ja-JP-NanamiNeural', name: 'Japanese Accent', lang: 'ja', type: 'special', locale: 'ja-JP' },
  { id: 'ko-KR-SunHiNeural', name: 'Korean Accent', lang: 'ko', type: 'special', locale: 'ko-KR' },
  { id: 'zh-CN-XiaoxiaoNeural', name: 'Mandarin Accent', lang: 'zh', type: 'special', locale: 'zh-CN' },
  { id: 'ru-RU-SvetlanaNeural', name: 'Russian Accent', lang: 'ru', type: 'special', locale: 'ru-RU' },
  { id: 'ar-SA-ZariyahNeural', name: 'Arabic Accent', lang: 'ar', type: 'special', locale: 'ar-SA' },
];

// Combined voice list for all categories
export const AVAILABLE_VOICES = [...MALE_VOICES, ...FEMALE_VOICES, ...OTHER_VOICES];

// Organize by category
export const VOICES_BY_CATEGORY = {
  male: MALE_VOICES,
  female: FEMALE_VOICES,
  others: OTHER_VOICES,
  all: AVAILABLE_VOICES,
};

// Speech rates (words per minute)
export const SPEECH_RATES = {
  slow: 120,
  normal: 150,
  fast: 200,
};

/**
 * Convert text to speech using edge-tts Python service or Coqui TTS for custom voices
 * @param {string} text - Text to convert
 * @param {object} options - Voice and speech options
 * @returns {Promise<object>} - Result with fileId and download URL
 */
export async function convertTextToSpeech(text, options = {}) {
  const { voiceId = 'en-US-GuyNeural' } = options;

  if (!text || text.trim().length === 0) {
    throw new Error('Text cannot be empty');
  }

  const fileId = uuidv4();
  const mp3File = join(UPLOADS_DIR, `${fileId}.mp3`);

  try {
    console.log(`\n🎙️ Converting to speech...`);
    console.log(`📢 Voice ID: ${voiceId}`);
    console.log(`📝 Text: "${text.substring(0, 60)}${text.length > 60 ? '...' : ''}"`);

    // Check if this is a custom voice
    if (voiceId.startsWith('custom_')) {
      return await convertWithCustomVoice(text, voiceId, fileId, mp3File);
    } else {
      // Use edge-tts for preset voices
      return await convertWithEdgeTTS(text, voiceId, fileId, mp3File);
    }
  } catch (error) {
    console.error(`❌ TTS Error: ${error.message}\n`);
    
    // Clean up file on error
    try {
      if (fs.existsSync(mp3File)) {
        await unlink(mp3File);
      }
    } catch (e) {
      console.error('Error cleaning up file:', e);
    }
    
    throw new Error(`Failed to convert text to speech: ${error.message}`);
  }
}

/**
 * Convert text using edge-tts for preset voices
 */
async function convertWithEdgeTTS(text, voiceId, fileId, mp3File) {
  // Validate voice exists
  const voiceObj = AVAILABLE_VOICES.find(v => v.id === voiceId);
  if (!voiceObj) {
    throw new Error(`Voice ${voiceId} not found`);
  }

  // Call Python TTS service
  const { stdout, stderr } = await execFileAsync('python', [
    TTS_SERVICE,
    text,
    voiceId,
    mp3File,
  ]);

  // Parse result from Python service
  const result = JSON.parse(stdout);

  if (!result.success) {
    throw new Error(result.error || 'Python TTS service failed');
  }

  // Verify file was created
  if (!fs.existsSync(mp3File)) {
    throw new Error('Audio file was not created by TTS service');
  }

  const fileSize = fs.statSync(mp3File).size;
  if (fileSize === 0) {
    throw new Error('Audio file is empty');
  }

  console.log(`✅ Audio generated: ${voiceObj.name}`);
  console.log(`📁 File size: ${fileSize} bytes\n`);

  return {
    success: true,
    fileId,
    filename: `${fileId}.mp3`,
    voiceId,
    voiceName: voiceObj.name,
    downloadUrl: `/uploads/${fileId}.mp3`,
    duration: 0,
  };
}

/**
 * Convert text using voice cloning for custom voices (Async/Background Processing)
 */
async function convertWithCustomVoice(text, voiceId, fileId, mp3File) {
  try {
    // Load custom voice metadata
    let customVoice = null;
    
    if (fs.existsSync(VOICES_DB)) {
      const dbContent = await readFile(VOICES_DB, 'utf-8');
      const db = JSON.parse(dbContent);
      customVoice = db.customVoices?.find(v => v.voiceId === voiceId);
    }

    if (!customVoice) {
      throw new Error(`Custom voice ${voiceId} not found in database`);
    }

    // Check if reference audio file exists
    const referenceAudioPath = join(CUSTOM_VOICES_DIR, customVoice.audioFile);
    if (!fs.existsSync(referenceAudioPath)) {
      throw new Error(`Reference audio file not found: ${customVoice.audioFile}`);
    }

    console.log(`🎭 Using custom voice: ${customVoice.voiceName}`);
    console.log(`📋 Reference audio: ${customVoice.audioFile}`);
    console.log(`⏳ Submitting to background voice cloning queue...`);

    // Submit to background queue instead of waiting
    const queueResult = await voiceCloningQueue.submitJob(
      text,
      referenceAudioPath,
      mp3File,
      voiceId
    );

    // Return immediately with job info
    return {
      success: true,
      fileId,
      filename: `${fileId}.mp3`,
      voiceId,
      voiceName: customVoice.voiceName,
      downloadUrl: `/uploads/${fileId}.mp3`,
      duration: 0,
      isCustomVoice: true,
      jobId: queueResult.jobId,
      jobStatus: queueResult.status,
      message: queueResult.message,
      estimatedTime: queueResult.estimatedTime,
      note: '🔄 Voice cloning is processing in the background. Audio will be available shortly.',
    };
  } catch (error) {
    throw error;
  }
}

/**
 * Get audio duration using ffmpeg
 * @param {string} filePath - Path to audio file
 * @returns {Promise<number>} - Duration in seconds
 */
export async function getAudioDuration(filePath) {
  return 0; // Duration calculation skipped
}

/**
 * Delete audio file
 * @param {string} fileId - File ID
 * @returns {Promise<boolean>}
 */
export async function deleteAudioFile(fileId) {
  const filePath = join(UPLOADS_DIR, `${fileId}.mp3`);
  try {
    if (fs.existsSync(filePath)) {
      await unlink(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
}

/**
 * Get audio file stats
 * @param {string} fileId - File ID
 * @returns {Promise<object>}
 */
export async function getAudioStats(fileId) {
  const filePath = join(UPLOADS_DIR, `${fileId}.mp3`);
  try {
    const stats = fs.statSync(filePath);
    const duration = await getAudioDuration(filePath);
    return {
      fileId,
      filename: `${fileId}.mp3`,
      size: stats.size,
      duration,
      createdAt: stats.birthtime,
    };
  } catch (error) {
    throw new Error('File not found');
  }
}

/**
 * Get voices by category
 * @param {string} category - Category name
 * @returns {Array}
 */
export function getVoicesByCategory(category) {
  return VOICES_BY_CATEGORY[category] || AVAILABLE_VOICES;
}

/**
 * Batch convert text to multiple voices
 * @param {string} text - Text to convert
 * @param {Array} voiceIds - Array of voice IDs
 * @returns {Promise<Array>} - Array of results
 */
export async function batchConvertText(text, voiceIds = []) {
  const results = [];
  
  // If no voices specified, use top 10 popular voices
  if (!voiceIds || voiceIds.length === 0) {
    voiceIds = [
      'en-US-GuyNeural', 'en-US-AriaNeural', 'en-US-BrianNeural', 'en-US-JennyNeural',
      'en-GB-RyanNeural', 'en-GB-SoniaNeural', 'en-US-BrianMultilingualNeural', 'en-US-AvaMultilingualNeural',
      'en-AU-WilliamNeural', 'en-AU-NatashaNeural'
    ];
  }
  
  for (const voiceId of voiceIds) {
    try {
      const voiceObj = AVAILABLE_VOICES.find(v => v.id === voiceId);
      if (!voiceObj) continue;
      
      const result = await convertTextToSpeech(text, { voiceId });
      results.push({
        voiceId,
        voiceName: voiceObj.name,
        ...result,
      });
    } catch (error) {
      console.error(`Failed to convert with voice ${voiceId}:`, error);
    }
  }
  
  return results;
}

/**
 * Get voice statistics
 * @returns {Object}
 */
export function getVoiceStats() {
  const males = MALE_VOICES.length;
  const females = FEMALE_VOICES.length;
  const others = OTHER_VOICES.length;
  
  return {
    totalVoices: AVAILABLE_VOICES.length,
    maleVoices: males,
    femaleVoices: females,
    otherVoices: others,
    languages: ['English'],
    categories: Object.keys(VOICES_BY_CATEGORY),
  };
}
