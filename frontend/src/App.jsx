import React, { useState } from 'react';
import Header from './components/Header';
import SimpleBulkConverter from './components/SimpleBulkConverter';
import VoiceRecorder from './components/VoiceRecorder';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('generator');

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        
        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-300">
          <button
            onClick={() => setActiveTab('generator')}
            className={`px-6 py-3 font-bold text-lg transition border-b-2 ${
              activeTab === 'generator'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            Voice Generator
          </button>
          <button
            onClick={() => setActiveTab('recorder')}
            className={`px-6 py-3 font-bold text-lg transition border-b-2 ${
              activeTab === 'recorder'
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            Create Custom Voice
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'generator' && <SimpleBulkConverter />}
        {activeTab === 'recorder' && <VoiceRecorder />}
      </div>
      
      {/* Footer */}
      <div className="text-center text-gray-600 py-8 border-t border-gray-200 mt-16">
        <p>Made for Dopra content creators</p>
        <p className="text-sm mt-2">Mera Audio 2024</p>
      </div>
    </div>
  );
}

export default App;
