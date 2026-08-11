import React, { useState, useEffect } from 'react';
import { useWidgetStore } from '../stores/widgetStore';
import { motion } from 'framer-motion';
import { GlassPanel } from './GlassPanel';
import { Play, SkipForward, SkipBack, Wifi, Moon, Volume2 } from 'lucide-react';
import { useWindowStore } from '../stores/windowStore';

// Fetch weather using Open-Meteo (free, no key) + browser geolocation
const useWeather = () => {
  const [data, setData] = useState<{ temp: number; code: number; city: string } | null>(null);

  useEffect(() => {

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        try {
          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=fahrenheit`
          );
          const json = await res.json();
          const cw = json.current_weather;
          // Reverse geocode with Open-Meteo nominatim proxy
          let city = 'Your Location';
          try {
            const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
            const geoJson = await geoRes.json();
            city = geoJson.address?.city || geoJson.address?.town || geoJson.address?.state || 'Your Location';
          } catch {}
          setData({ temp: Math.round(cw.temperature), code: cw.weathercode, city });
        } catch {
          setData({ temp: 72, code: 1, city: 'Unknown' });
        }
      },
      () => setData({ temp: 72, code: 1, city: 'Location denied' })
    );
  }, []);

  return data;
};

const wmoEmoji: Record<number, string> = {
  0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
  45: '🌫️', 48: '🌫️', 51: '🌦️', 53: '🌦️', 55: '🌧️',
  61: '🌧️', 63: '🌧️', 65: '🌧️', 71: '❄️', 73: '❄️', 75: '❄️',
  80: '🌦️', 81: '🌦️', 82: '⛈️', 95: '⛈️', 99: '⛈️',
};

export const WidgetLayer: React.FC = () => {
  const widgets = useWidgetStore(state => state.widgets);
  const updatePosition = useWidgetStore(state => state.updatePosition);
  const weather = useWeather();
  // Widgets sit below windows: z-10. They drop even lower when a window is maximized.
  const anyMaximized = useWindowStore(state => state.windows.some(w => w.state === 'maximized'));

  return (
    <div className={`absolute inset-0 pointer-events-none ${anyMaximized ? 'z-0' : 'z-10'} overflow-hidden`}>
      {widgets.map(w => (
        <motion.div
          key={w.id}
          drag
          dragMomentum={false}
          onDragEnd={(_, info) => {
            updatePosition(w.id, { x: w.position.x + info.offset.x, y: w.position.y + info.offset.y });
          }}
          initial={false}
          animate={{ x: w.position.x, y: w.position.y }}
          className="absolute pointer-events-auto"
        >
          <WidgetContent type={w.type} weather={weather} />
        </motion.div>
      ))}
    </div>
  );
};

const WidgetContent: React.FC<{ type: string; weather: ReturnType<typeof useWeather> }> = ({ type, weather }) => {
  const [, forceRender] = useState(0);
  useEffect(() => {
    const t = setInterval(() => forceRender(p => p + 1), 10000);
    return () => clearInterval(t);
  }, []);

  switch (type) {
    case 'clock':
      return (
        <GlassPanel className="p-6 flex flex-col items-center justify-center rounded-3xl w-48 h-48 bg-black/60 border-white/10 text-white shadow-2xl">
          <div className="text-4xl font-light tabular-nums">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
          <div className="text-xs text-white/50 mt-2">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</div>
        </GlassPanel>
      );
    case 'weather':
      return (
        <GlassPanel className="p-5 flex flex-col items-center justify-center rounded-3xl w-48 h-48 bg-gradient-to-br from-blue-600/50 to-indigo-900/60 border-white/10 text-white shadow-2xl">
          {weather ? (
            <>
              <div className="text-4xl mb-1">{wmoEmoji[weather.code] ?? '🌡️'}</div>
              <div className="text-3xl font-semibold">{weather.temp}°F</div>
              <div className="text-xs text-white/70 mt-1 text-center">{weather.city}</div>
            </>
          ) : (
            <div className="text-white/40 text-sm">Loading…</div>
          )}
        </GlassPanel>
      );
    case 'calendar':
      return (
        <GlassPanel className="p-4 flex flex-col rounded-3xl w-48 bg-black/60 border-white/10 text-white shadow-2xl">
          <div className="text-red-400 font-medium text-sm mb-2">{new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</div>
          <div className="grid grid-cols-7 gap-0.5 text-[10px] text-center text-white/50 mb-1">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <div key={i}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-[10px] text-center">
            {Array.from({ length: 31 }).map((_, i) => (
              <div key={i} className={`p-0.5 rounded-full ${i + 1 === new Date().getDate() ? 'bg-red-500 text-white font-bold' : 'hover:bg-white/10 text-white/70'}`}>
                {i + 1}
              </div>
            ))}
          </div>
        </GlassPanel>
      );
    case 'music':
      return (
        <GlassPanel className="p-4 flex flex-col rounded-3xl w-64 bg-black/60 border-white/10 text-white shadow-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-tr from-purple-500 to-pink-500 rounded-xl shrink-0" />
            <div className="overflow-hidden">
              <div className="font-medium text-sm truncate">No track playing</div>
              <div className="text-xs text-white/50">Open Music Player</div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-5">
            <SkipBack size={16} className="text-white/50" />
            <div className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 transition-transform cursor-pointer">
              <Play size={14} className="ml-0.5" />
            </div>
            <SkipForward size={16} className="text-white/50" />
          </div>
        </GlassPanel>
      );
    case 'quickActions':
      return (
        <GlassPanel className="p-4 grid grid-cols-2 gap-2 rounded-3xl w-48 bg-black/60 border-white/10 text-white shadow-2xl">
          <div className="flex flex-col items-center justify-center p-3 bg-blue-500/30 text-blue-300 rounded-xl">
            <Wifi size={18} className="mb-1" />
            <span className="text-[10px]">Wi-Fi</span>
          </div>
          <div className="flex flex-col items-center justify-center p-3 bg-white/10 rounded-xl">
            <Moon size={18} className="mb-1" />
            <span className="text-[10px]">Focus</span>
          </div>
          <div className="col-span-2 flex items-center gap-2 px-2 py-2 bg-white/10 rounded-xl">
            <Volume2 size={13} className="text-white/50 shrink-0" />
            <div className="h-1 bg-white/20 rounded-full flex-1">
              <div className="h-full bg-white rounded-full w-2/3" />
            </div>
          </div>
        </GlassPanel>
      );
    case 'notes':
      return (
        <GlassPanel className="p-4 flex flex-col rounded-3xl w-48 h-48 bg-yellow-950/60 border-yellow-400/20 text-yellow-100 shadow-2xl">
          <div className="font-medium text-sm mb-2 opacity-70">Quick Note</div>
          <textarea
            className="flex-1 bg-transparent border-none outline-none resize-none text-sm placeholder-yellow-100/30"
            placeholder="Type here…"
          />
        </GlassPanel>
      );
    default:
      return null;
  }
};
