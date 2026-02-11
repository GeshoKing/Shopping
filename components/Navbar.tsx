
import React, { useState, useEffect } from 'react';

interface NavbarProps {
  onHome: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onHome }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg sticky top-0 z-50 px-4 py-3 flex items-center justify-between smooth-animate">
      <div 
        className="flex items-center gap-2 cursor-pointer select-none active:scale-95 transition-transform"
        onClick={onHome}
      >
        <div className="bg-white text-blue-600 rounded-lg p-1 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
        </div>
        <h1 className="text-xl font-bold tracking-tight">مُفكرة المشتريات</h1>
      </div>
      
      <div className="flex items-center gap-3">
        <button 
          onClick={toggleFullscreen}
          className="p-2 hover:bg-blue-500 rounded-xl transition-colors active:scale-90"
          title={isFullscreen ? "خروج من ملء الشاشة" : "دخول ملء الشاشة"}
        >
          {isFullscreen ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
          )}
        </button>
        <div className="text-sm opacity-80 hidden sm:block bg-blue-700/50 px-3 py-1 rounded-full">
          تنظيم ذكي ⚡
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
