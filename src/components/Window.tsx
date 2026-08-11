import React, { useRef, useCallback, Suspense } from 'react';
import { motion, AnimatePresence, useDragControls, useReducedMotion } from 'framer-motion';
import { X, Minus, Maximize2, Square } from 'lucide-react';
import { useWindowStore } from '../stores/windowStore';
import { useAppStore } from '../stores/appStore';
import { cn, GlassPanel } from './GlassPanel';
import type { AppFallback as AppFallbackType } from './WindowManager';

type ResizeDirection = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';

interface WindowProps {
  id: string;
  appComponents: Record<string, React.LazyExoticComponent<React.FC>>;
  AppFallback: typeof AppFallbackType;
}

export const Window: React.FC<WindowProps> = ({ id, appComponents, AppFallback }) => {
  const windowState = useWindowStore(state => state.windows.find(w => w.id === id));
  const { bringToFront, closeWindow, minimizeWindow, maximizeWindow, updatePosition, updateSize } = useWindowStore();
  const installedApps = useAppStore(state => state.installedApps);
  const dragControls = useDragControls();
  const shouldReduceMotion = useReducedMotion();

  const isResizing = useRef(false);
  const resizeStart = useRef({ x: 0, y: 0, w: 0, h: 0, left: 0, top: 0, direction: 'se' as ResizeDirection });

  const handleResizeMouseDown = useCallback((direction: ResizeDirection, e: React.MouseEvent) => {
    if (!windowState || windowState.state === 'maximized') return;
    e.preventDefault();
    e.stopPropagation();
    isResizing.current = true;
    resizeStart.current = {
      x: e.clientX,
      y: e.clientY,
      w: windowState.size.width,
      h: windowState.size.height,
      left: windowState.position.x,
      top: windowState.position.y,
      direction,
    };

    const onMouseMove = (ev: MouseEvent) => {
      if (!isResizing.current) return;
      const dx = ev.clientX - resizeStart.current.x;
      const dy = ev.clientY - resizeStart.current.y;
      const minW = 320;
      const minH = 240;
      const maxW = window.innerWidth - 24;
      const maxH = window.innerHeight - 24;
      const activeDirection = resizeStart.current.direction;
      let newW = resizeStart.current.w;
      let newH = resizeStart.current.h;
      let newX = resizeStart.current.left;
      let newY = resizeStart.current.top;

      if (activeDirection.includes('e')) {
        newW = Math.min(maxW, Math.max(minW, resizeStart.current.w + dx));
      }
      if (activeDirection.includes('s')) {
        newH = Math.min(maxH, Math.max(minH, resizeStart.current.h + dy));
      }
      if (activeDirection.includes('w')) {
        newW = Math.min(maxW, Math.max(minW, resizeStart.current.w - dx));
        newX = resizeStart.current.left + (resizeStart.current.w - newW);
      }
      if (activeDirection.includes('n')) {
        newH = Math.min(maxH, Math.max(minH, resizeStart.current.h - dy));
        newY = resizeStart.current.top + (resizeStart.current.h - newH);
      }

      newX = Math.max(0, Math.min(window.innerWidth - newW, newX));
      newY = Math.max(0, Math.min(window.innerHeight - newH, newY));
      updatePosition(id, { x: newX, y: newY });
      updateSize(id, { width: newW, height: newH });
    };

    const onMouseUp = () => {
      isResizing.current = false;
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, [windowState, id, updatePosition, updateSize]);

  if (!windowState) return null;

  const appDef = installedApps.find(a => a.id === windowState.appId);
  const AppComponent = appComponents[windowState.appId];

  const isMaximized = windowState.state === 'maximized';
  const isMinimized = windowState.state === 'minimized';

  if (isMinimized) return null;

  const handlePointerDown = () => bringToFront(id);

  const handleTitlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    bringToFront(id);
    if (!isMaximized) {
      dragControls.start(e);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && isMaximized) maximizeWindow(id); // restore from fullscreen
    if ((e.metaKey || e.ctrlKey) && e.key === 'w') { e.preventDefault(); closeWindow(id); }
    if ((e.metaKey || e.ctrlKey) && e.key === 'm') { e.preventDefault(); minimizeWindow(id); }
  };

  return (
    <AnimatePresence>
      <motion.div
        drag={!isMaximized && !isResizing.current}
        dragControls={dragControls}
        dragListener={false}
        dragMomentum={false}
        dragElastic={0}
        onDragEnd={(_, info) => {
          const nextX = windowState.position.x + info.offset.x;
          const nextY = windowState.position.y + info.offset.y;
          if (nextX <= 16) {
            updatePosition(id, { x: 0, y: 0 });
            updateSize(id, { width: Math.floor(window.innerWidth / 2), height: window.innerHeight });
            return;
          }
          if (nextX + windowState.size.width >= window.innerWidth - 16) {
            const width = Math.floor(window.innerWidth / 2);
            updatePosition(id, { x: window.innerWidth - width, y: 0 });
            updateSize(id, { width, height: window.innerHeight });
            return;
          }
          updatePosition(id, {
            x: Math.max(0, Math.min(window.innerWidth - windowState.size.width, nextX)),
            y: Math.max(0, Math.min(window.innerHeight - 48, nextY))
          });
        }}
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92, y: 16 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
          x: isMaximized ? 0 : windowState.position.x,
          width: isMaximized ? '100vw' : windowState.size.width,
          height: isMaximized ? '100vh' : windowState.size.height,
        }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 16 }}
        transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', damping: 28, stiffness: 320 }}
        style={{
          zIndex: isMaximized ? 60 : windowState.zIndex,
          position: 'absolute',
          top: isMaximized ? 0 : windowState.position.y,
          left: isMaximized ? 0 : windowState.position.x,
          width: isMaximized ? '100vw' : windowState.size.width,
          height: isMaximized ? '100vh' : windowState.size.height,
          pointerEvents: 'auto',
        }}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        role="dialog"
        aria-label={appDef?.name}
        aria-modal="true"
        tabIndex={-1}
      >
        <GlassPanel className={cn(
          "w-full h-full flex flex-col overflow-hidden transition-shadow duration-200",
          !isMaximized && "rounded-xl border border-white/20 shadow-2xl",
          isMaximized && "rounded-none border-none"
        )}>
          {/* Title Bar */}
          <div
            className="h-10 flex items-center justify-between px-3 bg-black/50 border-b border-white/10 select-none shrink-0"
            onDoubleClick={() => maximizeWindow(id)}
            onPointerDown={handleTitlePointerDown}
            aria-label={`${appDef?.name} title bar`}
          >
            <div className="flex items-center gap-2 text-white font-medium text-sm">
              <span>{appDef?.name}</span>
            </div>

            <div className="flex items-center gap-1.5" role="group" aria-label="Window controls">
              <button
                onClick={() => minimizeWindow(id)}
                className="w-3 h-3 rounded-full bg-yellow-400 hover:bg-yellow-300 transition-colors flex items-center justify-center group"
                title="Minimize (⌘M)"
                aria-label="Minimize window"
              >
                <Minus size={8} className="opacity-0 group-hover:opacity-100 text-yellow-900" />
              </button>
              <button
                onClick={() => maximizeWindow(id)}
                className="w-3 h-3 rounded-full bg-green-400 hover:bg-green-300 transition-colors flex items-center justify-center group"
                title={isMaximized ? 'Restore (Esc)' : 'Maximize'}
                aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
              >
                {isMaximized
                  ? <Square size={7} className="opacity-0 group-hover:opacity-100 text-green-900" />
                  : <Maximize2 size={7} className="opacity-0 group-hover:opacity-100 text-green-900" />
                }
              </button>
              <button
                onClick={() => closeWindow(id)}
                className="w-3 h-3 rounded-full bg-red-400 hover:bg-red-300 transition-colors flex items-center justify-center group"
                title="Close (⌘W)"
                aria-label="Close window"
              >
                <X size={8} className="opacity-0 group-hover:opacity-100 text-red-900" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-auto bg-black/60 text-white min-h-0" role="main">
            {AppComponent ? (
              <Suspense fallback={<AppFallback />}>
                <AppComponent />
              </Suspense>
            ) : (
              <div className="p-4 text-white/50">App not found</div>
            )}
          </div>
        </GlassPanel>

        {/* Resize Handles */}
        {!isMaximized && (
          <>
            {resizeHandles.map(handle => (
              <div
                key={handle.direction}
                className={handle.className}
                onMouseDown={(e) => handleResizeMouseDown(handle.direction, e)}
                aria-hidden="true"
              />
            ))}
            <div
              className="absolute bottom-0 right-0 w-5 h-5 pointer-events-none z-10"
              aria-hidden="true"
              style={{
                background: 'linear-gradient(135deg, transparent 50%, rgba(255,255,255,0.25) 50%)',
                borderBottomRightRadius: '0.75rem',
              }}
            />
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

const resizeHandles: Array<{ direction: ResizeDirection; className: string }> = [
  { direction: 'n', className: 'absolute top-0 left-3 right-3 h-2 cursor-n-resize z-20' },
  { direction: 'ne', className: 'absolute top-0 right-0 w-4 h-4 cursor-ne-resize z-20' },
  { direction: 'e', className: 'absolute top-3 bottom-3 right-0 w-2 cursor-e-resize z-20' },
  { direction: 'se', className: 'absolute bottom-0 right-0 w-5 h-5 cursor-se-resize z-20' },
  { direction: 's', className: 'absolute bottom-0 left-3 right-3 h-2 cursor-s-resize z-20' },
  { direction: 'sw', className: 'absolute bottom-0 left-0 w-4 h-4 cursor-sw-resize z-20' },
  { direction: 'w', className: 'absolute top-3 bottom-3 left-0 w-2 cursor-w-resize z-20' },
  { direction: 'nw', className: 'absolute top-0 left-0 w-4 h-4 cursor-nw-resize z-20' },
];
