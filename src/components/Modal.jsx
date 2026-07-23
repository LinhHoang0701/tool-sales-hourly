'use client';
import { useEffect, useRef } from 'react';

export default function Modal({ open, onClose, className = '', children }) {
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    function handleKey(e) {
      if (e.key === 'Escape') onClose?.();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-overlay"
      ref={overlayRef}
      style={{ display: 'flex' }}
      onClick={(e) => { if (e.target === overlayRef.current) onClose?.(); }}
    >
      <div className={className}>
        {children}
      </div>
    </div>
  );
}
