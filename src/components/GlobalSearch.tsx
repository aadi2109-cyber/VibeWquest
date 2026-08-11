import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { File, Search, Settings } from 'lucide-react';
import { GlassPanel } from './GlassPanel';
import { useAppStore } from '../stores/appStore';
import { useWindowStore } from '../stores/windowStore';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

type SearchResult = {
  id: string;
  title: string;
  subtitle: string;
  type: 'app' | 'file' | 'setting';
  appId?: string;
};

const staticResults: SearchResult[] = [
  { id: 'file-documents', title: 'Documents', subtitle: 'File Explorer folder', type: 'file', appId: 'explorer' },
  { id: 'file-pictures', title: 'Pictures', subtitle: 'File Explorer folder', type: 'file', appId: 'explorer' },
  { id: 'setting-wallpaper', title: 'Wallpaper', subtitle: 'Settings', type: 'setting', appId: 'settings' },
  { id: 'setting-appearance', title: 'Appearance', subtitle: 'Settings', type: 'setting', appId: 'settings' },
  { id: 'setting-widgets', title: 'Widgets', subtitle: 'Settings', type: 'setting', appId: 'settings' },
];

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const apps = useAppStore(state => state.installedApps);
  const openApp = useWindowStore(state => state.openApp);

  const results = useMemo(() => {
    const appResults: SearchResult[] = apps.map(app => ({
      id: `app-${app.id}`,
      title: app.name,
      subtitle: 'Application',
      type: 'app',
      appId: app.id,
    }));
    const allResults = [...appResults, ...staticResults];
    const normalized = query.trim().toLowerCase();
    if (!normalized) return allResults.slice(0, 8);
    return allResults.filter(result =>
      `${result.title} ${result.subtitle}`.toLowerCase().includes(normalized)
    );
  }, [apps, query]);

  const openResult = useCallback((result: SearchResult) => {
    if (result.appId) {
      openApp(result.appId);
    }
    onClose();
  }, [onClose, openApp]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(index => Math.min(results.length - 1, index + 1));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(index => Math.max(0, index - 1));
      }
      if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        openResult(results[activeIndex]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, isOpen, onClose, openResult, results]);

  // Clear query when closed
  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      className="absolute inset-0 z-[200] flex items-start justify-center pt-24 pointer-events-auto px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <GlassPanel className="w-full max-w-[560px] flex flex-col z-10 bg-black/80 border-white/20 shadow-2xl overflow-hidden">
        <div className="flex items-center px-4 py-3 border-b border-white/10">
          <Search size={20} className="text-white/50 mr-3 shrink-0" />
          <input
            ref={inputRef}
            autoFocus
            type="text"
            placeholder="Search apps..."
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-white/40 text-base"
            value={query}
            onChange={e => setQuery(e.target.value)}
            role="combobox"
            aria-expanded="true"
            aria-controls="global-search-results"
            aria-activedescendant={results[activeIndex]?.id}
          />
          <kbd className="text-white/30 text-xs border border-white/10 rounded px-1.5 py-0.5 ml-2">ESC</kbd>
        </div>

        <div id="global-search-results" className="p-2 flex flex-col gap-0.5 max-h-[320px] overflow-auto" role="listbox">
          {results.length > 0 && (
            <p className="text-white/30 text-[10px] px-3 py-1 uppercase tracking-wider">Results</p>
          )}
          {results.map((result, index) => {
            const Icon = result.type === 'file' ? File : result.type === 'setting' ? Settings : Search;
            return (
            <button
              key={result.id}
              id={result.id}
              role="option"
              aria-selected={activeIndex === index}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-white transition-colors group ${activeIndex === index ? 'bg-white/15' : 'hover:bg-white/10'}`}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => openResult(result)}
            >
              <div className="w-8 h-8 rounded-lg bg-white/15 border border-white/10 flex items-center justify-center font-medium text-sm shrink-0">
                {result.type === 'app' ? result.title[0] : <Icon size={15} />}
              </div>
              <div>
                <div className="font-medium text-sm">{result.title}</div>
                <div className="text-white/40 text-xs">{result.subtitle}</div>
              </div>
            </button>
            );
          })}
          {results.length === 0 && query && (
            <div className="p-6 text-center text-white/40 text-sm">
              No results for &ldquo;{query}&rdquo;
            </div>
          )}
          {!query && (
            <div className="p-4 text-center text-white/30 text-xs">
              Start typing to search…
            </div>
          )}
        </div>
      </GlassPanel>
    </div>
  );
};
