import React, { lazy } from 'react';
import { useWindowStore } from '../stores/windowStore';
import { Window } from './Window';

// Lazy-load all app components for code splitting
const appComponents: Record<string, React.LazyExoticComponent<React.FC>> = {
  explorer: lazy(() => import('../apps/FileExplorer').then(m => ({ default: m.FileExplorer }))),
  settings: lazy(() => import('../apps/Settings').then(m => ({ default: m.Settings }))),
  calculator: lazy(() => import('../apps/Calculator').then(m => ({ default: m.Calculator }))),
  notes: lazy(() => import('../apps/Notes').then(m => ({ default: m.Notes }))),
  gallery: lazy(() => import('../apps/Gallery').then(m => ({ default: m.Gallery }))),
  music: lazy(() => import('../apps/MusicPlayer').then(m => ({ default: m.MusicPlayer }))),
  browser: lazy(() => import('../apps/Browser').then(m => ({ default: m.Browser }))),
  terminal: lazy(() => import('../apps/Terminal').then(m => ({ default: m.Terminal }))),
};

const AppFallback = () => (
  <div className="flex-1 flex items-center justify-center text-white/30 text-sm">
    <div className="flex flex-col items-center gap-3">
      <div className="w-6 h-6 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
      <span>Loading…</span>
    </div>
  </div>
);

export { appComponents, AppFallback };

export const WindowManager: React.FC = () => {
  const windows = useWindowStore(state => state.windows);

  return (
    <div className="absolute inset-0 pointer-events-none z-30" aria-label="Window Manager" role="region">
      {windows.map(w => (
        <Window key={w.id} id={w.id} appComponents={appComponents} AppFallback={AppFallback} />
      ))}
    </div>
  );
};
