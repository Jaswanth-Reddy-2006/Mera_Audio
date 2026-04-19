import React from 'react';
import { FiDownload, FiCopy, FiTrash2 } from 'react-icons/fi';

const AudioPlayer = ({ audio, onDelete }) => {
  if (!audio) return null;

  const handleCopy = () => {
    const url = `${window.location.origin}${audio.downloadUrl}`;
    navigator.clipboard.writeText(url);
    alert('URL copied to clipboard!');
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = `${window.location.origin}${audio.downloadUrl}`;
    link.download = audio.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="card mt-6 border-l-4 border-indigo-600 bg-gradient-to-r from-indigo-50 to-transparent">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-800">Audio Generated</h3>
          <p className="text-sm text-gray-600 mt-1">Voice: {audio.voiceName || 'Unknown'}</p>
        </div>
        <button
          onClick={() => onDelete(audio.fileId)}
          className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded-lg transition"
          title="Delete this audio"
        >
          <FiTrash2 size={20} />
        </button>
      </div>

      <audio
        controls
        className="w-full mb-4 bg-gray-100 rounded-lg"
        src={audio.downloadUrl}
      />

      <div className="grid grid-cols-2 gap-2 mb-4 text-sm text-gray-600">
        <div>
          <span className="font-semibold">Duration:</span> {formatDuration(audio.duration)}
        </div>
        <div>
          <span className="font-semibold">File ID:</span> {audio.fileId.slice(0, 8)}...
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleDownload}
          className="btn-primary flex items-center gap-2"
        >
          <FiDownload /> Download
        </button>
        <button
          onClick={handleCopy}
          className="btn-secondary flex items-center gap-2"
        >
          <FiCopy /> Copy Link
        </button>
      </div>
    </div>
  );
};

export default AudioPlayer;
