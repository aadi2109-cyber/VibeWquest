import React, { useEffect, useRef, useState } from 'react';
import { useSettingsStore } from '../stores/settingsStore';
import { useAppStore } from '../stores/appStore';
import { cn } from './GlassPanel';
import { WindowManager } from './WindowManager';
import { Dock } from './Dock';
import { SystemTray } from './SystemTray';
import { GlobalSearch } from './GlobalSearch';
import { ContextMenu } from './ContextMenu';
import { WidgetLayer } from './WidgetLayer';
import { NotificationCenter, useGlobalShortcuts } from './NotificationCenter';
import { useWindowStore } from '../stores/windowStore';
import { Folder, Settings, Calculator, FileText, Image, Music, Globe, Terminal } from 'lucide-react';

const iconMap: Record<string, React.FC<any>> = {
  explorer: Folder,
  settings: Settings,
  calculator: Calculator,
  notes: FileText,
  gallery: Image,
  music: Music,
  browser: Globe,
  terminal: Terminal,
};

export const Desktop: React.FC = () => {
  const wallpaper = useSettingsStore(state => state.wallpaper);
  const theme = useSettingsStore(state => state.theme);
  const installedApps = useAppStore(state => state.installedApps);
  const openApp = useWindowStore(state => state.openApp);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const desktopRef = useRef<HTMLDivElement>(null);

  useGlobalShortcuts();

  // Global Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
      // ⌘, → settings
      if ((e.metaKey || e.ctrlKey) && e.key === ',') {
        e.preventDefault();
        openApp('settings');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openApp]);

  const handleDesktopClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || e.target === desktopRef.current) {
      setSelectedId(null);
    }
  };

  return (
    <div
      ref={desktopRef}
      className={cn(
        "relative w-screen h-screen overflow-hidden",
        theme === 'dark' ? 'bg-black' : 'bg-gray-200'
      )}
      onClick={handleDesktopClick}
      role="main"
      aria-label="Cosmos OS Desktop"
    >
      {/* Wallpaper */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-in-out"
        style={{ backgroundImage: `url(${wallpaper})` }}
        aria-hidden="true"
      />
      {/* Dark overlay — deepened for true dark mode feel */}
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-700",
          theme === 'dark' ? "bg-black/25" : "bg-black/5"
        )}
        aria-hidden="true"
      />

      {/* Desktop Icons */}
      <nav
        className="absolute top-10 left-4 flex flex-col gap-2 z-20 pointer-events-none"
        aria-label="Desktop icons"
      >
        {installedApps.slice(0, 4).map((app) => {
          const Icon = iconMap[app.id] || Folder;
          return (
            <div
              key={app.id}
              role="button"
              tabIndex={0}
              aria-label={`Open ${app.name}`}
              className={cn(
                "flex flex-col items-center justify-center gap-1 p-2 rounded-xl pointer-events-auto transition-all cursor-pointer w-16",
                selectedId === app.id
                  ? "bg-white/25 scale-105"
                  : "hover:bg-white/10 hover:scale-105"
              )}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedId(app.id);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                openApp(app.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openApp(app.id);
                }
              }}
            >
              <div className="w-12 h-12 bg-white/15 rounded-xl backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-lg">
                <Icon size={24} aria-hidden="true" />
              </div>
              <span className="text-white text-[10px] font-medium text-shadow text-center leading-tight select-none">
                {app.name}
              </span>
            </div>
          );
        })}
      </nav>

      {/* OS Layers — ordered by z-index */}
      <WidgetLayer />
      <WindowManager />
      <NotificationCenter />
      <Dock onSearchClick={() => setSearchOpen(true)} />
      <SystemTray />
      <GlobalSearch isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <ContextMenu />
    </div>
  );
};
