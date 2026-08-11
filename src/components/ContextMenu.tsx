import React, { useEffect, useState } from 'react';
import { GlassPanel } from './GlassPanel';

export const ContextMenu: React.FC = () => {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      setPosition({ x: e.clientX, y: e.clientY });
    };
    
    const handleClick = () => setPosition(null);

    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('click', handleClick);
    
    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  if (!position) return null;

  return (
    <div 
      className="fixed z-[999] pointer-events-auto"
      style={{ left: position.x, top: position.y }}
    >
      <GlassPanel className="w-48 py-1 text-sm text-white flex flex-col">
        <button className="px-4 py-2 text-left hover:bg-white/10">New Folder</button>
        <button className="px-4 py-2 text-left hover:bg-white/10">Change Wallpaper</button>
        <div className="h-px bg-white/10 my-1" />
        <button className="px-4 py-2 text-left hover:bg-white/10">Settings</button>
      </GlassPanel>
    </div>
  );
};
