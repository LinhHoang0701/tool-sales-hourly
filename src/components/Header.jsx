'use client';
import { useTokenCtx } from '@/contexts/TokenContext';

export default function Header({ dark, onToggleTheme }) {
  const { token, formatCountdown } = useTokenCtx();
  const countdown = formatCountdown?.();

  return (
    <header className="header">
      <div className="header-inner">
        <div className="logo">
          <div className="logo-icon">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
            </svg>
          </div>
          <div>
            <div className="logo-title">POS SalesHourly</div>
            <div className="logo-sub">Tangent 360 · v3.0</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {token && (
            <div className="header-auth-chip auth-ok">
              <span className="header-auth-dot"></span>
              <span>Đã đăng nhập</span>
              {countdown && <span className="header-auth-countdown">{countdown}</span>}
            </div>
          )}
          <button className="btn btn-ghost btn-sm" onClick={onToggleTheme}>
            {dark ? (
              <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            ) : (
              <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            )}
            <span>{dark ? 'Sáng' : 'Tối'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
