import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WidgetState {
  id: string;
  type: 'clock' | 'calendar' | 'weather' | 'notes' | 'music' | 'quickActions';
  position: { x: number; y: number };
}

interface WidgetStore {
  widgets: WidgetState[];
  updatePosition: (id: string, pos: { x: number; y: number }) => void;
  addWidget: (type: WidgetState['type']) => void;
  removeWidget: (id: string) => void;
}

export const useWidgetStore = create<WidgetStore>()(
  persist(
    (set) => ({
      widgets: [
        { id: 'default-clock', type: 'clock', position: { x: window.innerWidth - 260, y: 60 } },
        { id: 'default-weather', type: 'weather', position: { x: window.innerWidth - 260, y: 230 } }
      ],
      updatePosition: (id, pos) => set((state) => ({
        widgets: state.widgets.map(w => w.id === id ? { ...w, position: pos } : w)
      })),
      addWidget: (type) => set((state) => ({
        widgets: [...state.widgets, { id: `${type}-${Date.now()}`, type, position: { x: window.innerWidth - 260, y: 60 } }]
      })),
      removeWidget: (id) => set((state) => ({
        widgets: state.widgets.filter(w => w.id !== id)
      }))
    }),
    {
      name: 'cosmos-widgets',
      version: 2,
    }
  )
);
