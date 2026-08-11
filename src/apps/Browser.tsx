import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, Home, Search } from 'lucide-react';

export const Browser: React.FC = () => {
  const [url, setUrl] = useState('https://cosmos-os.local');
  const [input, setInput] = useState(url);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let finalUrl = input;
    if (!finalUrl.startsWith('http')) {
      finalUrl = 'https://' + finalUrl;
    }
    setUrl(finalUrl);
    setInput(finalUrl);
  };

  return (
    <div className="flex flex-col h-full bg-white text-black">
      {/* Browser Chrome */}
      <div className="h-12 bg-gray-100 border-b border-gray-300 flex items-center px-2 gap-2">
        <div className="flex items-center gap-1">
          <button className="p-1.5 rounded hover:bg-gray-200 text-gray-500">
            <ChevronLeft size={18} />
          </button>
          <button className="p-1.5 rounded hover:bg-gray-200 text-gray-500">
            <ChevronRight size={18} />
          </button>
          <button className="p-1.5 rounded hover:bg-gray-200 text-gray-700">
            <RotateCw size={16} />
          </button>
          <button className="p-1.5 rounded hover:bg-gray-200 text-gray-700 ml-1">
            <Home size={16} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="flex-1 flex items-center bg-white border border-gray-300 rounded-md px-3 py-1 shadow-inner focus-within:ring-2 focus-within:ring-blue-500">
          <Search size={14} className="text-gray-400 mr-2" />
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 border-none outline-none text-sm text-gray-800"
          />
        </form>
      </div>

      {/* Browser Viewport (Mock) */}
      <div className="flex-1 flex flex-col items-center justify-center bg-white p-8 text-center">
        <div className="w-24 h-24 mb-6 rounded-full bg-blue-100 flex items-center justify-center">
          <GlobeIcon size={48} className="text-blue-500" />
        </div>
        <h1 className="text-2xl font-semibold text-gray-800 mb-2">Welcome to {url}</h1>
        <p className="text-gray-500 max-w-md">
          This is a simulated browser environment for Cosmos OS. Web browsing is not supported in this mockup.
        </p>
      </div>
    </div>
  );
};

// simple globe icon for the mockup body
const GlobeIcon = ({ size, className }: any) => (
  <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);
