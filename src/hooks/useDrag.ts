import { useEffect, useRef, useState } from 'react';

export function useDrag(onDrag: (deltaX: number, deltaY: number) => void) {
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const element = dragRef.current;
    if (!element) return;

    let startX = 0;
    let startY = 0;

    const onMouseDown = (e: MouseEvent) => {
      e.preventDefault();
      startX = e.clientX;
      startY = e.clientY;
      setIsDragging(true);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      startX = e.clientX;
      startY = e.clientY;
      onDrag(deltaX, deltaY);
    };

    const onMouseUp = () => {
      setIsDragging(false);
    };

    element.addEventListener('mousedown', onMouseDown);
    if (isDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    }

    return () => {
      element.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [isDragging, onDrag]);

  return { dragRef, isDragging };
}
