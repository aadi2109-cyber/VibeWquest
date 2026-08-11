import React, { useState, useEffect } from 'react';
import { Wifi, Volume2, Moon, X } from 'lucide-react';
import { GlassPanel } from './GlassPanel';
import { useSettingsStore } from '../stores/settingsStore';

// Simulated battery that slowly drains
const useBattery = () => {
  const [level, setLevel] = useState(82);
  useEffect(() => {
    // Try native Battery API
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((b: any) => {
        setLevel(Math.round(b.level * 100));
        b.addEventListener('levelchange', () => setLevel(Math.round(b.level * 100)));
      }).catch(() => {});
    }
  }, []);
  return level;
};

const BatteryIcon: React.FC<{ level: number }> = ({ level }) => {
  const fill = level > 20 ? (level > 50 ? '#4ade80' : '#facc15') : '#ef4444';
  const w = Math.max(2, (level / 100) * 18);
  return (
    <svg width="24" height="14" viewBox="0 0 24 14" fill="none">
      <rect x="1" y="1" width="20" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <rect x="21" y="4" width="2" height="6" rx="1" fill="currentColor" opacity="0.6" />
      <rect x="2" y="2" width={w} height="10" rx="1" fill={fill} />
    </svg>
  );
};

export const SystemTray: React.FC = () => {
  const [time, setTime] = useState(new Date());
  const [showQuickSettings, setShowQuickSettings] = useState(false);
  const batteryLevel = useBattery();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute top-0 right-0 p-2 z-50 pointer-events-auto">
      <div
        className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white cursor-pointer hover:bg-black/50 transition-colors"
        onClick={() => setShowQuickSettings(!showQuickSettings)}
      >
        <Wifi size={14} />
        <div className="flex items-center gap-1">
          <BatteryIcon level={batteryLevel} />
          <span className="text-[11px] text-white/70">{batteryLevel}%</span>
        </div>
        <span className="text-xs font-medium">
          {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      {showQuickSettings && (
        <div className="absolute top-12 right-2 w-72">
          <QuickSettings onClose={() => setShowQuickSettings(false)} />
        </div>
      )}
    </div>
  );
};

const QuickSettings: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { theme, setTheme } = useSettingsStore();
  const [volume, setVolume] = useState(70);
  const [wifi, setWifi] = useState(true);

  return (
    <GlassPanel className="p-4 flex flex-col gap-4 text-white bg-black/80 border-white/10">
      <div className="flex justify-between items-center">
        <span className="font-semibold text-sm">Quick Settings</span>
        <button onClick={onClose} className="hover:bg-white/10 p-1 rounded-full transition-colors">
          <X size={16} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-colors ${theme === 'dark' ? 'bg-blue-500/30 border-blue-400/50 text-blue-200' : 'bg-white/10 border-white/10 hover:bg-white/20'}`}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          <Moon size={20} className="mb-1.5" />
          <span className="text-xs">Dark Mode</span>
        </button>
        <button
          className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-colors ${wifi ? 'bg-blue-500/30 border-blue-400/50 text-blue-200' : 'bg-white/10 border-white/10 hover:bg-white/20'}`}
          onClick={() => setWifi(!wifi)}
        >
          <Wifi size={20} className="mb-1.5" />
          <span className="text-xs">Wi-Fi</span>
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs text-white/60">
          <span>Volume</span>
          <span>{volume}%</span>
        </div>
        <div className="flex items-center gap-2">
          <Volume2 size={14} className="text-white/50 shrink-0" />
          <input
            type="range"
            min="0" max="100"
            value={volume}
            onChange={e => setVolume(Number(e.target.value))}
            className="flex-1 accent-blue-400"
          />
        </div>
      </div>
    </GlassPanel>
  );
};
