import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { FiMic, FiPlay, FiTrash2, FiStopCircle } from 'react-icons/fi';

export default function VoiceRecorder() {
  const [recording, setRecording] = useState(false);
  const [voiceName, setVoiceName] = useState('');
  const [customVoices, setCustomVoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [playingVoice, setPlayingVoice] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const timerRef = useRef(null);

  // Load custom voices on mount
  useEffect(() => {
    loadCustomVoices();
  }, []);

  // Load custom voices
  const loadCustomVoices = async () => {
    try {
      const response = await axios.get('/api/voices/list');
      setCustomVoices(response.data.customVoices || []);
    } catch (err) {
      console.error('Error loading custom voices:', err);
    }
  };

  // Start recording
  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        // Use actual format the browser records in (WebM on most browsers)
        const mimeType = MediaRecorder.isTypeSupported('audio/wav') ? 'audio/wav' : 'audio/webm';
        const audioBlob = new Blob(chunksRef.current, { type: mimeType });
        handleUploadVoice(audioBlob, mimeType);
      };

      mediaRecorder.start();
      setRecording(true);
      setRecordingTime(0);

      // Timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  // Stop recording
  const handleStopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      clearInterval(timerRef.current);

      // Stop all tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
  };

  // Upload voice
  const handleUploadVoice = async (audioBlob, mimeType) => {
    if (!voiceName.trim()) {
      alert('Please enter a name for your voice');
      setRecording(false);
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      const fileExt = mimeType === 'audio/wav' ? 'wav' : 'webm';
      formData.append('audio', audioBlob, `recording.${fileExt}`);
      formData.append('voiceName', voiceName.trim());

      const response = await axios.post('/api/voices/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        setCustomVoices([...customVoices, response.data.voice]);
        setVoiceName('');
        alert('Voice created successfully!');
      }
    } catch (err) {
      console.error('Error uploading voice:', err);
      alert('Failed to upload voice: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  // Play voice recording
  const handlePlayVoice = (voiceId, audioFile) => {
    if (playingVoice === voiceId) {
      setPlayingVoice(null);
      return;
    }

    const audio = new Audio(`http://localhost:5000/custom_voices/${audioFile}`);
    audio.crossOrigin = 'anonymous';
    audio.play().catch(err => {
      console.error('Playback error:', err);
      alert('Failed to play recording');
    });
    audio.onended = () => setPlayingVoice(null);
    setPlayingVoice(voiceId);
  };

  // Delete custom voice
  const handleDeleteVoice = async (voiceId) => {
    if (!window.confirm('Are you sure you want to delete this custom voice?')) {
      return;
    }

    try {
      const response = await axios.delete(`/api/voices/delete/${voiceId}`);
      if (response.data.success) {
        setCustomVoices(customVoices.filter(v => v.voiceId !== voiceId));
        alert('Voice deleted successfully');
      }
    } catch (err) {
      console.error('Error deleting voice:', err);
      alert('Failed to delete voice');
    }
  };

  // Format recording time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="w-full">
      {/* Recording Section */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-lg border-2 border-purple-300 mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <FiMic className="text-purple-600" size={24} />
          Create Your Custom Voice
        </h2>

        {/* Recording Input */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Voice Name (e.g., "My Professional Voice")
            </label>
            <input
              type="text"
              value={voiceName}
              onChange={(e) => setVoiceName(e.target.value)}
              placeholder="Enter a name for your voice..."
              disabled={recording}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-100"
            />
          </div>

          {/* Recording Controls */}
          <div className="flex gap-3 items-center">
            {!recording ? (
              <button
                onClick={handleStartRecording}
                disabled={!voiceName.trim() || loading}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg font-bold flex items-center gap-2 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <FiMic size={20} />
                Start Recording
              </button>
            ) : (
              <>
                <button
                  onClick={handleStopRecording}
                  className="px-6 py-3 bg-red-600 text-white rounded-lg font-bold flex items-center gap-2 hover:bg-red-700 transition animate-pulse"
                >
                  <FiStopCircle size={20} />
                  Stop Recording
                </button>
                <div className="text-lg font-mono text-red-600 font-bold">
                  {formatTime(recordingTime)}
                </div>
              </>
            )}

            {loading && <p className="text-gray-600">Uploading...</p>}
          </div>

          <p className="text-sm text-gray-600 italic">
            Record at least 3-5 seconds of your voice for better voice cloning results
          </p>
        </div>
      </div>

      {/* Custom Voices List */}
      {customVoices.length > 0 && (
        <div className="bg-white p-6 rounded-lg border border-gray-300">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Your Custom Voices ({customVoices.length})
          </h3>

          <div className="space-y-3">
            {customVoices.map((voice) => (
              <div
                key={voice.voiceId}
                className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-transparent rounded-lg border border-purple-200 hover:border-purple-400 transition"
              >
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800">{voice.voiceName}</h4>
                  <p className="text-xs text-gray-500">
                    Created: {new Date(voice.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handlePlayVoice(voice.voiceId, voice.audioFile)}
                    className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition ${
                      playingVoice === voice.voiceId
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    <FiPlay size={16} />
                    {playingVoice === voice.voiceId ? 'Playing...' : 'Play'}
                  </button>

                  <button
                    onClick={() => handleDeleteVoice(voice.voiceId)}
                    className="px-4 py-2 bg-red-100 text-red-600 rounded-lg font-medium text-sm hover:bg-red-200 transition flex items-center gap-2"
                  >
                    <FiTrash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-600 mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            Once your custom voices are created, you'll be able to use them to generate voiceovers in the main generator!
          </p>
        </div>
      )}
    </div>
  );
}
