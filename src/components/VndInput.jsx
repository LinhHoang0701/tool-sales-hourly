'use client';
import { useState, useCallback, useRef } from 'react';
import { formatVND } from '@/lib/format';

export default function VndInput({ value, onChange, readOnly = false, className = '', style = {} }) {
  const [editing, setEditing] = useState(false);
  const [raw, setRaw] = useState('');
  const valueRef = useRef(value);
  valueRef.current = value;

  const handleFocus = useCallback(() => {
    if (readOnly) return;
    setEditing(true);
    const n = parseFloat(valueRef.current) || 0;
    setRaw(n === 0 ? '' : String(n));
  }, [readOnly]);

  const handleBlur = useCallback(() => {
    setEditing(false);
    const n = parseFloat(raw) || 0;
    onChange?.(n);
  }, [raw, onChange]);

  const handleChange = useCallback((e) => {
    setRaw(e.target.value);
  }, []);

  return (
    <input
      type="text"
      inputMode="decimal"
      className={className}
      style={style}
      readOnly={readOnly}
      value={editing ? raw : formatVND(value)}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onChange={handleChange}
    />
  );
}
