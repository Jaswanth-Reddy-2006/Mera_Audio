import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiCopy, FiDownload } from 'react-icons/fi';

const BulkConverter = () => {
  const [text, setText] = useState('');
  const [voiceIds, setVoiceIds] = useState([
    'en-m1', 'en-f1', 'male-deep', 'female-young', 'special-robot'
  ]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [allVoices, setAllVoices] = useState([]);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    fetchVoices();
  }, []);

  const fetchVoices = async () => {
    try {
      const response = await axios.get('/api/tts/voices');
      setAllVoices(response.data.voices || []);
    } catch (err) {
      console.error('Failed to fetch voices:', err);
    }
  };

  const handleTextChange = (e) => {
    const value = e.target.value;
    setText(value);
    setCharCount(value.length);
  };

  const handleVoiceToggle = (voiceId) => {
    if (voiceIds.includes(voiceId)) {
      setVoiceIds(voiceIds.filter(v => v !== voiceId));
    } else {
      setVoiceIds([...voiceIds, voiceId]);
    }
  };

  const selectCategory = (category) => {
    let selected = [];
    if (category === 'male') {
      selected = allVoices.filter(v => v.name.includes('Male')).slice(0, 10).map(v => v.id);
    } else if (category === 'female') {
      selected = allVoices.filter(v => v.name.includes('Female')).slice(0, 10).map(v => v.id);
    } else if (category === 'special') {
      selected = allVoices.filter(v => v.id.startsWith('special-')).map(v => v.id);
    } else if (category === 'all') {
      selected = allVoices.map(v => v.id);
    }
    setVoiceIds(selected);
  };

  const handleBatchConvert = async () => {
    if (!text.trim()) {
      alert('Please enter some text');
      return;
    }

    if (voiceIds.length === 0) {
      alert('Please select at least one voice');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('/api/tts/batch-convert', {
        text,
        voiceIds,
      });

      if (response.data.success) {
        setResults(response.data.data || []);
        alert(`✅ Generated audio for ${response.data.count} voices!`);
      }
    } catch (err) {
      console.error('Batch convert error:', err);
      alert('Failed to batch convert: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card mt-8 bg-gradient-to-br from-purple-50 to-pink-50">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">🚀 Bulk Converter</h2>
      <p className="text-gray-600 mb-4">Generate audio in multiple voices at once!</p>

      {/* Text Input */}
      <div className="mb-4">
        <label className="block text-gray-700 font-semibold mb-2">Your Script</label>
        <textarea
          value={text}
          onChange={handleTextChange}
          placeholder="Enter text to convert..."
          rows="4"
          className="textarea-field"
          disabled={loading}
        />
        <div className="text-sm text-gray-500 mt-1">{charCount} / 5000 characters</div>
      </div>

      {/* Voice Selection */}
      <div className="mb-4">
        <label className="block text-gray-700 font-semibold mb-2">
          Select Voices ({voiceIds.length})
        </label>

        {/* Quick Selection Buttons */}
        <div className="flex gap-2 mb-3 flex-wrap">
          <button
            onClick={() => selectCategory('male')}
            className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
            disabled={loading}
          >
            Top 10 Male
          </button>
          <button
            onClick={() => selectCategory('female')}
            className="px-3 py-1 bg-pink-500 text-white rounded text-sm hover:bg-pink-600"
            disabled={loading}
          >
            Top 10 Female
          </button>
          <button
            onClick={() => selectCategory('special')}
            className="px-3 py-1 bg-purple-500 text-white rounded text-sm hover:bg-purple-600"
            disabled={loading}
          >
            All Special
          </button>
          <button
            onClick={() => selectCategory('all')}
            className="px-3 py-1 bg-indigo-500 text-white rounded text-sm hover:bg-indigo-600"
            disabled={loading}
          >
            All Voices
          </button>
        </div>

        {/* Voice Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-96 overflow-y-auto p-2 bg-white rounded border border-gray-200">
          {allVoices.map((voice) => (
            <label key={voice.id} className="flex items-center gap-2 cursor-pointer p-2 hover:bg-gray-100 rounded">
              <input
                type="checkbox"
                checked={voiceIds.includes(voice.id)}
                onChange={() => handleVoiceToggle(voice.id)}
                disabled={loading}
              />
              <span className="text-xs truncate">{voice.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Convert Button */}
      <button
        onClick={handleBatchConvert}
        disabled={loading || voiceIds.length === 0}
        className={`w-full font-bold py-3 px-4 rounded-lg text-white flex items-center justify-center gap-2 ${
          loading || voiceIds.length === 0
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
        }`}
      >
        {loading ? (
          <>
            <span className="loading-spinner" />
            Converting {voiceIds.length} voices...
          </>
        ) : (
          <>
            🚀 Generate All Audios
          </>
        )}
      </button>

      {/* Results */}
      {results.length > 0 && (
        <div className="mt-6 pt-6 border-t-2 border-gray-300">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Generated Audios ({results.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {results.map((result) => (
              <div key={result.fileId} className="bg-white p-4 rounded-lg border border-gray-200">
                <p className="font-semibold text-sm text-gray-700 mb-2">{result.voiceName}</p>
                <audio controls className="w-full mb-2" src={result.downloadUrl} />
                <div className="flex gap-2">
                  <a
                    href={result.downloadUrl}
                    download={result.filename}
                    className="flex-1 btn-secondary text-sm flex items-center justify-center gap-1"
                  >
                    <FiDownload /> Download
                  </a>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}${result.downloadUrl}`);
                      alert('Link copied!');
                    }}
                    className="flex-1 btn-primary text-sm flex items-center justify-center gap-1"
                  >
                    <FiCopy /> Copy
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkConverter;
