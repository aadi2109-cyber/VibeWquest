import { create } from 'zustand';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  title?: string;
}

interface NotificationStore {
  notifications: Notification[];
  push: (n: Omit<Notification, 'id'>) => void;
  dismiss: (id: string) => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],
  push: (n) => set((state) => ({
    notifications: [...state.notifications, { ...n, id: Date.now().toString() }]
  })),
  dismiss: (id) => set((state) => ({
    notifications: state.notifications.filter(n => n.id !== id)
  }))
}));
