'use client';
import { useTokenCtx } from '@/contexts/TokenContext';
import Modal from './Modal';

export default function RenewTokenModal() {
  const { showRenewModal, setShowRenewModal, loading, error, refresh } = useTokenCtx();

  return (
    <Modal open={showRenewModal} onClose={() => setShowRenewModal(false)} className="modal-card">
      <div className="modal-header">
        <div className="modal-logo" style={{ background: '#fffbeb' }}>
          <svg width="22" height="22" fill="none" stroke="#d97706" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <div>
          <div className="modal-title">Phiên đăng nhập sắp hết hạn</div>
          <div className="modal-subtitle">Token sẽ hết hạn trong ít phút nữa</div>
        </div>
      </div>
      <div className="modal-body" style={{ paddingBottom: 8 }}>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>Nhấn nút bên dưới để tự động lấy token mới.</p>
        {error && <div className="modal-error">{error}</div>}
      </div>
      <div className="modal-footer">
        <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading} onClick={refresh}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/>
          </svg>
          {loading ? 'Đang lấy token…' : 'Lấy token mới'}
          {loading && <span className="spinner"></span>}
        </button>
      </div>
    </Modal>
  );
}
