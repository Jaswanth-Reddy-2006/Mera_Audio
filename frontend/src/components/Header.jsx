import React from 'react';

const Header = () => {
  return (
    <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white py-8 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 border-2 border-white rounded-full flex items-center justify-center">
            <span className="text-xl font-bold">MIC</span>
          </div>
          <div>
            <h1 className="text-4xl font-bold">Mera Audio</h1>
            <p className="text-gray-300 text-sm mt-1">Professional Voice Generation Platform</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
