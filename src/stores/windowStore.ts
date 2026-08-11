import { create } from 'zustand';

export interface WindowState {
  id: string;
  appId: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
  state: 'open' | 'minimized' | 'maximized';
}

interface WindowStore {
  windows: WindowState[];
  bringToFront: (id: string) => void;
  openApp: (appId: string) => void;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  restoreWindow: (id: string) => void;
  updatePosition: (id: string, pos: { x: number; y: number }) => void;
  updateSize: (id: string, size: { width: number; height: number }) => void;
}

export const useWindowStore = create<WindowStore>((set) => ({
  windows: [],
  bringToFront: (id) => set((state) => {
    const maxZ = Math.max(0, ...state.windows.map(w => w.zIndex));
    return {
      windows: state.windows.map(w => 
        w.id === id ? { ...w, zIndex: maxZ + 1 } : w
      )
    };
  }),
  openApp: (appId) => set((state) => {
    const exists = state.windows.find(w => w.appId === appId);
    const maxZ = Math.max(0, ...state.windows.map(w => w.zIndex));
    if (exists) {
      return {
        windows: state.windows.map(w => 
          w.appId === appId ? { ...w, zIndex: maxZ + 1, state: 'open' } : w
        )
      };
    }
    return {
      windows: [
        ...state.windows,
        {
          id: `${appId}-${Date.now()}`,
          appId,
          position: { x: 100, y: 100 },
          size: { width: 600, height: 400 },
          zIndex: maxZ + 1,
          state: 'open'
        }
      ]
    };
  }),
  closeWindow: (id) => set((state) => ({
    windows: state.windows.filter(w => w.id !== id)
  })),
  minimizeWindow: (id) => set((state) => ({
    windows: state.windows.map(w => w.id === id ? { ...w, state: 'minimized' } : w)
  })),
  maximizeWindow: (id) => set((state) => ({
    windows: state.windows.map(w => w.id === id ? { ...w, state: w.state === 'maximized' ? 'open' : 'maximized' } : w)
  })),
  restoreWindow: (id) => set((state) => {
    const maxZ = Math.max(0, ...state.windows.map(w => w.zIndex));
    return {
      windows: state.windows.map(w => w.id === id ? { ...w, state: 'open', zIndex: maxZ + 1 } : w)
    };
  }),
  updatePosition: (id, pos) => set((state) => ({
    windows: state.windows.map(w => w.id === id ? { ...w, position: pos } : w)
  })),
  updateSize: (id, size) => set((state) => ({
    windows: state.windows.map(w => w.id === id ? { ...w, size } : w)
  })),
}));
