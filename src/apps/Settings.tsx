import React, { useState } from 'react';
import { useSettingsStore } from '../stores/settingsStore';
import { Moon, Sun, Monitor, Check } from 'lucide-react';

// Curated Unsplash wallpapers (direct image URLs, no API key needed)
const WALLPAPERS = [
  { label: 'Mountain Lake', url: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=2560&auto=format&fit=crop' },
  { label: 'Northern Lights', url: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?q=80&w=2560&auto=format&fit=crop' },
  { label: 'Desert Dunes', url: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?q=80&w=2560&auto=format&fit=crop' },
  { label: 'Forest Mist', url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=2560&auto=format&fit=crop' },
  { label: 'Starry Night', url: 'https://images.unsplash.com/photo-1516912481808-3406841bd33c?q=80&w=2560&auto=format&fit=crop' },
  { label: 'Ocean Cliff', url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?q=80&w=2560&auto=format&fit=crop' },
  { label: 'City Skyline', url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=2560&auto=format&fit=crop' },
  { label: 'Pink Sunset', url: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?q=80&w=2560&auto=format&fit=crop' },
  { label: 'Abstract Dark', url: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?q=80&w=2560&auto=format&fit=crop' },
  { label: 'Neon City', url: 'https://images.unsplash.com/photo-1542315192-1f61a1792f33?q=80&w=2560&auto=format&fit=crop' },
  { label: 'Snow Mountain', url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=2560&auto=format&fit=crop' },
  { label: 'Tropical Beach', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=2560&auto=format&fit=crop' },
];

const ACCENT_COLORS = [
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Rose', value: '#ef4444' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Orange', value: '#f97316' },
];

type Tab = 'appearance' | 'wallpaper';

export const Settings: React.FC = () => {
  const { theme, setTheme, wallpaper, setWallpaper, accentColor, setAccentColor } = useSettingsStore();
  const [tab, setTab] = useState<Tab>('appearance');

  const themes = [
    { id: 'light', name: 'Light', icon: Sun },
    { id: 'dark', name: 'Dark', icon: Moon },
  ];

  return (
    <div className="flex h-full bg-black/70 text-white">
      {/* Sidebar */}
      <div className="w-52 bg-black/30 border-r border-white/10 flex flex-col p-3 gap-1 shrink-0">
        <h2 className="font-semibold text-sm text-white/60 uppercase tracking-wider px-2 py-3">Settings</h2>
        <button
          onClick={() => setTab('appearance')}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${tab === 'appearance' ? 'bg-white/15 text-white' : 'hover:bg-white/10 text-white/60'}`}
        >
          <Monitor size={15} /> Appearance
        </button>
        <button
          onClick={() => setTab('wallpaper')}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${tab === 'wallpaper' ? 'bg-white/15 text-white' : 'hover:bg-white/10 text-white/60'}`}
        >
          <Sun size={15} /> Wallpaper
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-8">
        {tab === 'appearance' && (
          <div className="max-w-xl space-y-10">
            <section>
              <h3 className="text-base font-semibold mb-4">Theme</h3>
              <div className="flex gap-4">
                {themes.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id as any)}
                    className={`flex flex-col items-center gap-2.5 p-5 rounded-2xl border-2 transition-all ${
                      theme === t.id
                        ? 'border-blue-500 bg-blue-500/15 scale-105'
                        : 'border-white/10 hover:bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <t.icon size={28} />
                    <span className="text-sm font-medium">{t.name}</span>
                    {theme === t.id && <Check size={14} className="text-blue-400" />}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-base font-semibold mb-1">Accent Color</h3>
              <p className="text-white/40 text-xs mb-4">Used for highlights and active states</p>
              <div className="flex flex-wrap gap-3">
                {ACCENT_COLORS.map(c => (
                  <button
                    key={c.value}
                    onClick={() => setAccentColor(c.value)}
                    title={c.name}
                    className="group relative w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                    style={{ backgroundColor: c.value }}
                  >
                    {accentColor === c.value && (
                      <Check size={16} className="text-white drop-shadow" />
                    )}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {tab === 'wallpaper' && (
          <div className="max-w-2xl">
            <h3 className="text-base font-semibold mb-1">Wallpaper</h3>
            <p className="text-white/40 text-xs mb-6">Click a photo to apply it</p>

            {/* Current preview */}
            <div
              className="w-full h-36 rounded-2xl bg-cover bg-center border-2 border-blue-500/60 mb-6 shadow-xl"
              style={{ backgroundImage: `url(${wallpaper})` }}
            />

            <div className="grid grid-cols-3 gap-3">
              {WALLPAPERS.map(wp => {
                const active = wallpaper === wp.url;
                return (
                  <button
                    key={wp.url}
                    onClick={() => setWallpaper(wp.url)}
                    className={`relative group rounded-xl overflow-hidden aspect-video border-2 transition-all ${
                      active ? 'border-blue-400 scale-105 shadow-lg shadow-blue-500/30' : 'border-transparent hover:border-white/30'
                    }`}
                  >
                    <img
                      src={`${wp.url}&w=400&q=60`}
                      alt={wp.label}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className={`absolute inset-0 flex items-end p-2 bg-gradient-to-t from-black/60 to-transparent ${active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}>
                      <span className="text-white text-[10px] font-medium">{wp.label}</span>
                    </div>
                    {active && (
                      <div className="absolute top-2 right-2 bg-blue-500 rounded-full p-0.5">
                        <Check size={12} className="text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
