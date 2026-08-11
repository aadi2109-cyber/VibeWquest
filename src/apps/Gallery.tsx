import React, { useState } from 'react';
import { X } from 'lucide-react';

// Curated Unsplash photo IDs for gallery
const GALLERY_IMAGES = [
  { id: 1, url: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=800&auto=format&fit=crop', label: 'Mountain Lake' },
  { id: 2, url: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?q=80&w=800&auto=format&fit=crop', label: 'Northern Lights' },
  { id: 3, url: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?q=80&w=800&auto=format&fit=crop', label: 'Desert Dunes' },
  { id: 4, url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=800&auto=format&fit=crop', label: 'Forest Mist' },
  { id: 5, url: 'https://images.unsplash.com/photo-1516912481808-3406841bd33c?q=80&w=800&auto=format&fit=crop', label: 'Starry Night' },
  { id: 6, url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?q=80&w=800&auto=format&fit=crop', label: 'Ocean Cliff' },
  { id: 7, url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=800&auto=format&fit=crop', label: 'City Skyline' },
  { id: 8, url: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?q=80&w=800&auto=format&fit=crop', label: 'Pink Sunset' },
  { id: 9, url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=800&auto=format&fit=crop', label: 'Snow Mountain' },
  { id: 10, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop', label: 'Tropical Beach' },
  { id: 11, url: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?q=80&w=800&auto=format&fit=crop', label: 'Abstract Dark' },
  { id: 12, url: 'https://images.unsplash.com/photo-1542315192-1f61a1792f33?q=80&w=800&auto=format&fit=crop', label: 'Neon City' },
];

export const Gallery: React.FC = () => {
  const [selected, setSelected] = useState<(typeof GALLERY_IMAGES)[0] | null>(null);

  return (
    <div className="flex flex-col h-full bg-black/60 text-white">
      {/* Toolbar */}
      <div className="h-10 flex items-center px-4 gap-3 border-b border-white/10 bg-black/20 shrink-0">
        <span className="text-sm font-medium">Gallery</span>
        <span className="text-white/30 text-xs">{GALLERY_IMAGES.length} photos</span>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-auto p-4 grid grid-cols-3 gap-3 content-start">
        {GALLERY_IMAGES.map(img => (
          <button
            key={img.id}
            onClick={() => setSelected(img)}
            className="relative group rounded-xl overflow-hidden aspect-video focus-visible:ring-2 focus-visible:ring-blue-400 hover:scale-[1.02] transition-transform"
            aria-label={`View ${img.label}`}
          >
            <img
              src={img.url}
              alt={img.label}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-end p-2 opacity-0 group-hover:opacity-100">
              <span className="text-white text-[10px] font-medium drop-shadow-md">{img.label}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {selected && (
        <div
          className="absolute inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Viewing ${selected.label}`}
        >
          <button
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            onClick={() => setSelected(null)}
            aria-label="Close lightbox"
          >
            <X size={18} />
          </button>
          <div onClick={e => e.stopPropagation()} className="flex flex-col items-center gap-3 max-w-[85%] max-h-[85%]">
            <img
              src={selected.url.replace('w=800', 'w=1600')}
              alt={selected.label}
              className="rounded-xl max-h-[75vh] object-contain shadow-2xl"
            />
            <span className="text-white/70 text-sm">{selected.label}</span>
          </div>
        </div>
      )}
    </div>
  );
};
