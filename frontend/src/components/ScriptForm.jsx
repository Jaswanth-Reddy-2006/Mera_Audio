import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiMic } from 'react-icons/fi';

const ScriptForm = ({ onAudioGenerated, onVoicesLoaded }) => {
  const [text, setText] = useState('');
  const [voiceId, setVoiceId] = useState('en-m1');
  const [rate, setRate] = useState('normal');
  const [pitch, setPitch] = useState(50);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [voices, setVoices] = useState([]);
  const [charCount, setCharCount] = useState(0);
  const [voiceCategory, setVoiceCategory] = useState('all');
  const [filteredVoices, setFilteredVoices] = useState([]);

  useEffect(() => {
    fetchVoices();
  }, []);

  useEffect(() => {
    filterVoicesByCategory();
  }, [voices, voiceCategory]);

  const fetchVoices = async () => {
    try {
      const response = await axios.get('/api/tts/voices');
      const allVoices = response.data.voices || [];
      setVoices(allVoices);
      setFilteredVoices(allVoices);
      onVoicesLoaded?.(response.data);
    } catch (err) {
      console.error('Failed to fetch voices:', err);
      setVoices([]);
      setFilteredVoices([]);
    }
  };

  const filterVoicesByCategory = () => {
    if (voiceCategory === 'all') {
      setFilteredVoices(voices);
    } else if (voiceCategory === 'male') {
      setFilteredVoices(voices.filter(v => v.gender === 'male'));
    } else if (voiceCategory === 'female') {
      setFilteredVoices(voices.filter(v => v.gender === 'female'));
    } else if (voiceCategory === 'others') {
      setFilteredVoices(voices.filter(v => v.type === 'special'));
    } else {
      setFilteredVoices(voices);
    }
  };

  const handleTextChange = (e) => {
    const value = e.target.value;
    setText(value);
    setCharCount(value.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (text.trim().length === 0) {
      setError('Please enter some text');
      return;
    }

    if (text.length > 5000) {
      setError('Text is too long (max 5000 characters)');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('/api/tts/convert', {
        text,
        voiceId,
        rate,
        pitch: parseInt(pitch),
      });

      if (response.data.success) {
        onAudioGenerated?.(response.data.data);
        setText('');
        setCharCount(0);
        alert('✅ Audio generated successfully!');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message;
      setError(`Failed to generate audio: ${errorMessage}`);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
          <FiMic className="text-indigo-600" /> Convert Script to Audio
        </h2>
        {voices.length > 0 && (
          <div className="bg-indigo-100 text-indigo-800 px-4 py-2 rounded-full text-sm font-bold">
            {voices.length} Voices Available
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Text Area */}
        <div>
          <label className="block text-gray-700 font-semibold mb-2">
            Your Script
          </label>
          <textarea
            value={text}
            onChange={handleTextChange}
            placeholder="Paste your script here... (max 5000 characters)"
            rows="6"
            className="textarea-field"
            disabled={loading}
          />
          <div className="text-sm text-gray-500 mt-2">
            {charCount} / 5000 characters
          </div>
        </div>

        {/* Voice Category Selector - 4 Categories */}
        {voices.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setVoiceCategory('all')}
              className={`px-4 py-2 rounded-full font-semibold transition ${
                voiceCategory === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
              disabled={loading}
            >
              All ({voices.length})
            </button>
            <button
              type="button"
              onClick={() => setVoiceCategory('male')}
              className={`px-4 py-2 rounded-full font-semibold transition ${
                voiceCategory === 'male'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
              disabled={loading}
            >
              Male ({voices.filter(v => v.gender === 'male').length})
            </button>
            <button
              type="button"
              onClick={() => setVoiceCategory('female')}
              className={`px-4 py-2 rounded-full font-semibold transition ${
                voiceCategory === 'female'
                  ? 'bg-pink-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
              disabled={loading}
            >
              Female ({voices.filter(v => v.gender === 'female').length})
            </button>
            <button
              type="button"
              onClick={() => setVoiceCategory('others')}
              className={`px-4 py-2 rounded-full font-semibold transition ${
                voiceCategory === 'others'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
              disabled={loading}
            >
              Others ({voices.filter(v => v.type === 'special').length})
            </button>
          </div>
        )}

        {/* Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Voice Selection - Enhanced */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Voice
            </label>
            <select
              value={voiceId}
              onChange={(e) => setVoiceId(e.target.value)}
              className="input-field max-h-60"
              disabled={loading}
              size="1"
            >
              {filteredVoices.length > 0 ? (
                filteredVoices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))
              ) : (
                <option value="">Loading voices...</option>
              )}
            </select>
            <div className="text-xs text-gray-500 mt-1">
              {filteredVoices.length} available
            </div>
          </div>

          {/* Speech Rate */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Speed
            </label>
            <select
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="input-field"
              disabled={loading}
            >
              <option value="slow">Slow (120 WPM)</option>
              <option value="normal">Normal (150 WPM)</option>
              <option value="fast">Fast (200 WPM)</option>
            </select>
          </div>

          {/* Pitch */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Pitch
            </label>
            <input
              type="range"
              min="10"
              max="100"
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              className="w-full"
              disabled={loading}
            />
            <div className="text-xs text-gray-500 mt-1">
              {pitch < 40 ? 'Deep' : pitch > 70 ? 'High' : 'Normal'} ({pitch})
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && <div className="error-message text-center font-semibold">{error}</div>}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full text-lg font-bold py-3 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="loading-spinner" />
              Generating...
            </>
          ) : (
            <>
              🎙️ Generate Audio
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default ScriptForm;
