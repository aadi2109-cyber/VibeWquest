import React, { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { useAppStore } from '../stores/appStore';
import { useWindowStore } from '../stores/windowStore';
import { GlassPanel, cn } from './GlassPanel';
import { Settings, Calculator, FileText, Image, Music, Globe, Terminal, Folder, Search } from 'lucide-react';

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

interface DockProps {
  onSearchClick?: () => void;
}

export const Dock: React.FC<DockProps> = ({ onSearchClick }) => {
  const installedApps = useAppStore(state => state.installedApps);
  const { windows, openApp, restoreWindow, bringToFront } = useWindowStore();
  const mouseX = useMotionValue(Infinity);

  // Hide dock when any window is maximized
  const anyMaximized = windows.some(w => w.state === 'maximized');

  if (anyMaximized) return null;

  return (
    <div
      className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 h-16 pointer-events-auto"
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
    >
      <GlassPanel className="h-full flex items-center px-4 gap-3 rounded-2xl border border-white/20 bg-black/50">
        {installedApps.map((app) => (
          <DockIcon
            key={app.id}
            mouseX={mouseX}
            app={app}
            windows={windows}
            onLaunch={() => {
              const win = windows.find(w => w.appId === app.id);
              if (win) {
                if (win.state === 'minimized') {
                  restoreWindow(win.id);
                } else {
                  bringToFront(win.id);
                }
              } else {
                openApp(app.id);
              }
            }}
          />
        ))}

        {/* Divider + Search button */}
        <div className="w-px h-8 bg-white/20 mx-1" />
        <div className="relative group flex flex-col items-center">
          <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 text-white text-xs px-2 py-1 rounded border border-white/10 pointer-events-none whitespace-nowrap">
            Search (⌘K)
          </div>
          <button
            onClick={onSearchClick}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/10 border border-white/20 text-white shadow-lg hover:bg-white/20 transition-colors"
          >
            <Search size={18} />
          </button>
        </div>
      </GlassPanel>
    </div>
  );
};

const DockIcon = ({ mouseX, app, windows, onLaunch }: any) => {
  const ref = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const distance = useTransform(mouseX, (val: number) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-150, 0, 150], [40, 60, 40]);
  const width = useSpring(widthSync, { mass: 0.1, stiffness: shouldReduceMotion ? 1000 : 150, damping: shouldReduceMotion ? 100 : 12 });

  const Icon = iconMap[app.id] || Folder;
  const isOpen = windows.some((w: any) => w.appId === app.id && w.state !== 'minimized');
  const isMinimized = windows.some((w: any) => w.appId === app.id && w.state === 'minimized');

  return (
    <div className="relative group flex flex-col items-center">
      {/* Tooltip */}
      <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 text-white text-xs px-2 py-1 rounded border border-white/10 pointer-events-none whitespace-nowrap">
        {app.name}
      </div>

      <motion.button
        ref={ref}
        style={{ width, height: width }}
        onClick={onLaunch}
        className={cn(
          "flex items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white shadow-lg",
          "hover:bg-white/20 transition-colors duration-200"
        )}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.8 }}
      >
        <Icon size={22} />
      </motion.button>

      {/* Active Indicator */}
      <div className={cn(
        "h-1 w-1 rounded-full mt-1 transition-all",
        isOpen ? "bg-white" : isMinimized ? "bg-white/40" : "opacity-0"
      )} />
    </div>
  );
};
