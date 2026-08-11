import React, { useEffect } from 'react';
import { useWindowStore } from '../stores/windowStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useNotificationStore } from '../stores/notificationStore';
import { X, CheckCircle, Info, AlertTriangle, XCircle } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

const iconMap = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  error: XCircle,
};

const colorMap = {
  info: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  success: 'text-green-400 bg-green-500/10 border-green-500/20',
  warning: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  error: 'text-red-400 bg-red-500/10 border-red-500/20',
};

export const NotificationCenter: React.FC = () => {
  const { notifications, dismiss } = useNotificationStore();
  const shouldReduceMotion = useReducedMotion();

  // Auto-dismiss after 5s
  useEffect(() => {
    if (notifications.length === 0) return;
    const latest = notifications[notifications.length - 1];
    const t = setTimeout(() => dismiss(latest.id), 5000);
    return () => clearTimeout(t);
  }, [notifications, dismiss]);

  return (
    <div
      className="fixed top-12 right-3 z-[500] flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
      aria-label="Notifications"
    >
      <AnimatePresence>
        {notifications.map(n => {
          const Icon = iconMap[n.type];
          return (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 60, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.9 }}
              transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', damping: 25, stiffness: 300 }}
              className={`pointer-events-auto w-72 flex items-start gap-3 p-3 rounded-xl border backdrop-blur-md shadow-xl ${colorMap[n.type]}`}
              role="alert"
            >
              <Icon size={18} className="shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                {n.title && <div className="font-medium text-sm text-white">{n.title}</div>}
                <div className="text-xs text-white/70 truncate">{n.message}</div>
              </div>
              <button
                onClick={() => dismiss(n.id)}
                className="shrink-0 hover:bg-white/10 rounded-full p-0.5 transition-colors text-white/50 hover:text-white"
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

// Keyboard shortcut registry — global handler
export const useGlobalShortcuts = () => {
  const { windows, minimizeWindow, closeWindow } = useWindowStore();
  const reducedMotion = useSettingsStore(s => s.reducedMotion);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // ⌘, → Open settings is handled elsewhere
      if (e.key === 'Escape') {
        // Close topmost non-maximized window
        const top = [...windows]
          .filter(w => w.state === 'open')
          .sort((a, b) => b.zIndex - a.zIndex)[0];
        if (top) minimizeWindow(top.id);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [windows, minimizeWindow, closeWindow, reducedMotion]);
};
