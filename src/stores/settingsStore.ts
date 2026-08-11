import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsStore {
  wallpaper: string;
  accentColor: string;
  dockSize: number;
  dockAutohide: boolean;
  theme: 'dark' | 'light';
  reducedMotion: boolean;
  setWallpaper: (url: string) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  setAccentColor: (color: string) => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      wallpaper: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=2560&auto=format&fit=crop',
      accentColor: '#3b82f6',
      dockSize: 64,
      dockAutohide: false,
      theme: 'dark',
      reducedMotion: false,
      setWallpaper: (url) => set({ wallpaper: url }),
      setTheme: (theme) => set({ theme }),
      setAccentColor: (color) => set({ accentColor: color }),
    }),
    {
      name: 'cosmos-settings',
    }
  )
);
