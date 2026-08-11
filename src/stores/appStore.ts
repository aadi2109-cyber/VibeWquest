import { create } from 'zustand';
import React from 'react';

export interface AppDefinition {
  id: string;
  name: string;
  icon: string;
  component?: React.ComponentType;
}

interface AppStore {
  installedApps: AppDefinition[];
}

export const useAppStore = create<AppStore>(() => ({
  installedApps: [
    { id: 'explorer', name: 'File Explorer', icon: 'folder' },
    { id: 'settings', name: 'Settings', icon: 'settings' },
    { id: 'calculator', name: 'Calculator', icon: 'calculator' },
    { id: 'notes', name: 'Notes', icon: 'file-text' },
    { id: 'gallery', name: 'Gallery', icon: 'image' },
    { id: 'music', name: 'Music Player', icon: 'music' },
    { id: 'browser', name: 'Browser', icon: 'globe' },
    { id: 'terminal', name: 'Terminal', icon: 'terminal' },
  ]
}));
