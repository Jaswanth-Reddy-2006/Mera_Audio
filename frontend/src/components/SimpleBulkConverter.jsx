import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiTrash2, FiDownload, FiCopy } from 'react-icons/fi';

// Helper function to convert relative URLs to full backend URLs
const getBackendUrl = (relativePath) => {
  if (!relativePath) return '';
  if (relativePath.startsWith('http')) return relativePath;
  return `http://localhost:5000${relativePath}`;
};

export default function SimpleBulkConverter() {
  const [text, setText] = useState('');
  const [voices, setVoices] = useState([]);
  const [customVoices, setCustomVoices] = useState([]);
  const [selectedVoiceId, setSelectedVoiceId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [audios, setAudios] = useState([]); // Array of generated audios
  const [previewLoading, setPreviewLoading] = useState(null);
  const [voiceFilter, setVoiceFilter] = useState('all');

  // Fetch voices on mount
  useEffect(() => {
    const fetchVoices = async () => {
      try {
        const response = await axios.get('/api/tts/voices');
        const voicesList = response.data.voices || response.data || [];
        setVoices(voicesList);
        if (voicesList.length > 0) {
          setSelectedVoiceId(voicesList[0].id);
        }
      } catch (err) {
        console.error('Failed to fetch voices:', err);
        setVoices([]);
      }

      // Fetch custom voices
      try {
        const customResponse = await axios.get('/api/voices/list');
        setCustomVoices(customResponse.data.customVoices || []);
      } catch (err) {
        console.error('Failed to fetch custom voices:', err);
      }
    };
    fetchVoices();
  }, []);

  // Filter voices - only 4 categories
  const filteredVoices = voices.filter(v => {
    if (voiceFilter === 'male') return v.gender === 'male';
    if (voiceFilter === 'female') return v.gender === 'female';
    if (voiceFilter === 'others') return v.type === 'special';
    return true; // 'all'
  });

  // Preview voice with "hello"
  const handlePreviewVoice = async (voiceId) => {
    setPreviewLoading(voiceId);
    try {
      const response = await axios.post('/api/tts/convert', {
        text: 'Hello',
        voiceId: voiceId,
      });
      
      if (!response.data.downloadUrl) {
        alert('Error: No audio file generated');
        setPreviewLoading(null);
        return;
      }
      
      const fullUrl = getBackendUrl(response.data.downloadUrl);
      const audio = new Audio(fullUrl);
      audio.crossOrigin = 'anonymous';
      
      audio.onerror = (e) => {
        console.error('Audio playback error:', e);
        alert('Failed to play audio');
      };
      
      audio.onended = () => {
        setPreviewLoading(null);
      };
      
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          console.error('Audio play error:', err);
          alert('Audio playback failed: ' + err.message);
        });
      }
    } catch (err) {
      console.error('Preview error:', err);
      alert('Failed to preview voice');
    } finally {
      setTimeout(() => setPreviewLoading(null), 500);
    }
  };

  // Generate audio for full script
  const handleGenerate = async () => {
    if (!text.trim()) {
      alert('Please enter your script');
      return;
    }
    if (!selectedVoiceId) {
      alert('Please select a voice');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/tts/convert', {
        text,
        voiceId: selectedVoiceId,
      });
      
      // Check if this is a job-based response (custom voice cloning)
      if (response.data.jobId && response.data.jobStatus === 'queued') {
        // For custom voices: create an audio object with job tracking
        const audioWithJob = {
          fileId: response.data.fileId,
          filename: response.data.filename,
          voiceId: selectedVoiceId,
          voiceName: response.data.voiceName,
          downloadUrl: response.data.downloadUrl,
          isCustomVoice: true,
          jobId: response.data.jobId,
          jobStatus: response.data.jobStatus,
          isProcessing: true,
          createdAt: new Date().toISOString(),
        };
        
        setAudios([audioWithJob, ...audios]);
        
        // Start polling for job completion
        const pollJobStatus = setInterval(async () => {
          try {
            const jobResponse = await axios.get(`/api/tts/jobs/${response.data.jobId}`);
            const jobData = jobResponse.data.data;
            
            if (jobData.status === 'completed') {
              clearInterval(pollJobStatus);
              // Update audio with completed status
              setAudios(audios =>
                audios.map(a =>
                  a.fileId === response.data.fileId
                    ? { ...a, isProcessing: false, jobStatus: 'completed' }
                    : a
                )
              );
              alert(`✅ Voice cloning complete! Your audio is ready.`);
            } else if (jobData.status === 'failed') {
              clearInterval(pollJobStatus);
              setAudios(audios =>
                audios.map(a =>
                  a.fileId === response.data.fileId
                    ? { ...a, isProcessing: false, jobStatus: 'failed', error: jobData.error }
                    : a
                )
              );
              alert(`❌ Voice cloning failed: ${jobData.error}`);
            }
          } catch (err) {
            console.error('Error polling job status:', err);
          }
        }, 3000); // Poll every 3 seconds
        
        // Clear poll after 10 minutes max
        setTimeout(() => clearInterval(pollJobStatus), 600000);
      } else {
        // For preset voices: audio is ready immediately
        const audioData = {
          ...response.data,
          fileId: response.data.fileId,
          isProcessing: false,
          createdAt: new Date().toISOString(),
        };
        setAudios([audioData, ...audios]);
      }
      
      setText(''); // Clear text after generation
    } catch (err) {
      console.error('Generation error:', err);
      alert('Failed to generate audio: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  // Delete audio
  const handleDeleteAudio = (fileId) => {
    setAudios(audios.filter(a => a.fileId !== fileId));
  };

  // Download audio
  const handleDownload = (audio) => {
    const link = document.createElement('a');
    link.href = getBackendUrl(audio.downloadUrl);
    link.download = audio.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy link
  const handleCopyLink = (audio) => {
    const url = getBackendUrl(audio.downloadUrl);
    navigator.clipboard.writeText(url);
    alert('Link copied to clipboard!');
  };

  // Get selected voice object
  const selectedVoice = voices.find(v => v.id === selectedVoiceId);

  return (
    <div className="w-full">
      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        
        {/* LEFT: Script Input */}
        <div className="lg:col-span-1">
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-300">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Enter Your Script</h2>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 5000))}
              placeholder="Paste or type your script here..."
              className="w-full h-64 p-4 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-sans"
            />
            <div className="text-xs text-gray-500 mt-2 mb-4">
              {text.length} / 5000 characters
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading || !text.trim() || !selectedVoiceId}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {loading ? 'Generating...' : 'Generate Audio'}
            </button>
          </div>
        </div>

        {/* MIDDLE & RIGHT: Voice Selection & Results */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Voice Selection */}
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-300">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Select Voice</h2>
            
            {/* Filter Buttons - 4 Categories Only */}
            <div className="grid grid-cols-2 gap-2 mb-6">
              <button
                onClick={() => setVoiceFilter('all')}
                className={`px-3 py-2 rounded-lg font-medium text-sm transition ${
                  voiceFilter === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
                }`}
              >
                All ({voices.length})
              </button>
              <button
                onClick={() => setVoiceFilter('male')}
                className={`px-3 py-2 rounded-lg font-medium text-sm transition ${
                  voiceFilter === 'male'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
                }`}
              >
                Male ({voices.filter(v => v.gender === 'male').length})
              </button>
              <button
                onClick={() => setVoiceFilter('female')}
                className={`px-3 py-2 rounded-lg font-medium text-sm transition ${
                  voiceFilter === 'female'
                    ? 'bg-pink-600 text-white'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
                }`}
              >
                Female ({voices.filter(v => v.gender === 'female').length})
              </button>
              <button
                onClick={() => setVoiceFilter('others')}
                className={`px-3 py-2 rounded-lg font-medium text-sm transition ${
                  voiceFilter === 'others'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
                }`}
              >
                Others ({voices.filter(v => v.type === 'special').length})
              </button>
            </div>

            {/* Currently Selected */}
            {selectedVoice && (
              <div className="bg-blue-50 p-4 rounded-lg mb-6 border-l-4 border-blue-600">
                <p className="text-sm text-gray-600">Currently Selected</p>
                <p className="font-bold text-gray-800">{selectedVoice.name}</p>
              </div>
            )}

            {/* Voice List */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {/* Custom Voices Section */}
              {customVoices.length > 0 && (
                <>
                  <div className="sticky top-0 bg-white py-2 px-1 font-bold text-purple-600 text-sm border-b-2 border-purple-300">
                    Your Custom Voices ({customVoices.length})
                  </div>
                  {customVoices.map((voice) => (
                    <div
                      key={voice.voiceId}
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border-2 transition bg-gradient-to-r from-purple-50 to-transparent ${
                        selectedVoiceId === voice.voiceId
                          ? 'bg-purple-100 border-purple-600'
                          : 'border-purple-300 hover:border-purple-400'
                      }`}
                      onClick={() => setSelectedVoiceId(voice.voiceId)}
                    >
                      {/* Radio Button */}
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          selectedVoiceId === voice.voiceId
                            ? 'border-purple-600 bg-purple-600'
                            : 'border-purple-400'
                        }`}
                      >
                        {selectedVoiceId === voice.voiceId && (
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        )}
                      </div>

                      {/* Voice Name */}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 text-sm truncate">
                          {voice.voiceName}
                        </p>
                        <p className="text-xs text-purple-600">Your voice</p>
                      </div>

                      {/* Play Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePreviewVoice(voice.voiceId);
                        }}
                        disabled={previewLoading === voice.voiceId}
                        className="px-3 py-1 bg-purple-200 text-purple-700 rounded text-xs font-medium hover:bg-purple-300 disabled:opacity-50 flex-shrink-0 transition"
                      >
                        {previewLoading === voice.voiceId ? 'Playing...' : 'Play'}
                      </button>
                    </div>
                  ))}
                  <div className="border-b-2 border-gray-200 my-2"></div>
                  <div className="sticky top-0 bg-white py-2 px-1 font-bold text-blue-600 text-sm border-b-2 border-blue-300">
                    Preset Voices
                  </div>
                </>
              )}

              {/* Preset Voices */}
              {filteredVoices.map((voice) => (
                <div
                  key={voice.id}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border-2 transition ${
                    selectedVoiceId === voice.id
                      ? 'bg-blue-50 border-blue-600'
                      : 'bg-white border-gray-300 hover:border-gray-400'
                  }`}
                  onClick={() => setSelectedVoiceId(voice.id)}
                >
                  {/* Radio Button */}
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      selectedVoiceId === voice.id
                        ? 'border-blue-600 bg-blue-600'
                        : 'border-gray-400'
                    }`}
                  >
                    {selectedVoiceId === voice.id && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>

                  {/* Voice Name */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 text-sm truncate">
                      {voice.name}
                    </p>
                  </div>

                  {/* Play Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePreviewVoice(voice.id);
                    }}
                    disabled={previewLoading === voice.id}
                    className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-xs font-medium hover:bg-gray-300 disabled:opacity-50 flex-shrink-0 transition"
                  >
                    {previewLoading === voice.id ? 'Playing...' : 'Play'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Generated Audios List */}
          {audios.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Generated Audios ({audios.length})</h2>
              
              {audios.map((audio) => (
                <div
                  key={audio.fileId}
                  className={`p-5 rounded-lg border-l-4 shadow-sm ${
                    audio.isProcessing
                      ? 'bg-yellow-50 border-yellow-600'
                      : audio.jobStatus === 'failed'
                      ? 'bg-red-50 border-red-600'
                      : 'bg-gradient-to-r from-indigo-50 to-transparent border-indigo-600'
                  }`}
                >
                  {/* Header with delete button */}
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-800">Your Audio</h3>
                      <p className="text-sm text-gray-600">Voice: {audio.voiceName}</p>
                      {audio.isProcessing && (
                        <p className="text-xs text-yellow-700 mt-1">
                          ⏳ Processing... (Custom voice cloning in progress)
                        </p>
                      )}
                      {audio.jobStatus === 'failed' && (
                        <p className="text-xs text-red-700 mt-1">
                          ❌ Failed: {audio.error}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteAudio(audio.fileId)}
                      className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded transition"
                      title="Delete this audio"
                    >
                      <FiTrash2 size={20} />
                    </button>
                  </div>
                  
                  {/* Audio Player - Only show when ready */}
                  {audio.isProcessing ? (
                    <div className="w-full mb-3 p-4 bg-yellow-100 text-yellow-800 rounded-lg text-center">
                      <p className="text-sm font-medium">
                        🔄 Your voice is being cloned... This usually takes 30-60 seconds.
                      </p>
                      <p className="text-xs mt-2">Please wait while the AI generates your voiceover.</p>
                    </div>
                  ) : audio.jobStatus === 'failed' ? (
                    <div className="w-full mb-3 p-4 bg-red-100 text-red-800 rounded-lg text-center">
                      <p className="text-sm font-medium">Failed to generate audio</p>
                    </div>
                  ) : (
                    <audio
                      controls
                      src={getBackendUrl(audio.downloadUrl)}
                      className="w-full mb-3 h-10 rounded-lg"
                    />
                  )}

                  {/* Action Buttons */}
                  {!audio.isProcessing && audio.jobStatus !== 'failed' && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleDownload(audio)}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg font-semibold text-sm hover:bg-green-700 transition flex items-center justify-center gap-2"
                      >
                        <FiDownload size={16} /> Download
                      </button>
                      <button
                        onClick={() => handleCopyLink(audio)}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold text-sm hover:bg-blue-700 transition flex items-center justify-center gap-2"
                      >
                        <FiCopy size={16} /> Copy Link
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border-l-4 border-blue-600 p-6 rounded-lg">
        <h3 className="font-bold text-gray-800 mb-3">How to Use</h3>
        <ol className="text-gray-700 text-sm space-y-2 list-decimal list-inside">
          <li>Enter or paste your script in the left panel</li>
          <li>Choose a voice category (Male, Female, Others, or All)</li>
          <li>Browse voices and click PLAY to preview each voice saying "Hello"</li>
          <li>Click on a voice to select it (shows blue highlight)</li>
          <li>Click GENERATE AUDIO to create your audio file</li>
          <li>Multiple audios stack below - click delete (X) to remove any</li>
          <li>Download MP3 or copy the link to share</li>
        </ol>
      </div>
    </div>
  );
}
