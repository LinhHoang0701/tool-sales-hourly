'use client';
import { useSales } from '@/contexts/SalesContext';
import Modal from './Modal';

export default function RestoreDataModal() {
  const { showRestoreModal, restoreData, discardData } = useSales();

  return (
    <Modal open={showRestoreModal} onClose={restoreData} className="restore-modal-card">
      <div className="restore-modal-icon-wrap">
        <div className="restore-modal-icon">
          <svg width="28" height="28" fill="none" stroke="#d97706" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
      </div>
      <div className="restore-modal-title">Phát hiện dữ liệu chưa gửi</div>
      <div className="restore-modal-subtitle">
        Bạn có dữ liệu báo cáo từ phiên trước. Bạn muốn khôi phục lại hay xoá và bắt đầu mới?
      </div>
      <div className="restore-modal-actions">
        <button className="btn btn-secondary" onClick={discardData} style={{ flex: 1 }}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
          Xoá dữ liệu cũ
        </button>
        <button className="btn btn-primary" onClick={restoreData} style={{ flex: 1 }}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/>
          </svg>
          Khôi phục dữ liệu
        </button>
      </div>
    </Modal>
  );
}
