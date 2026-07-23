'use client';
import { useSales } from '@/contexts/SalesContext';
import { useToast } from '@/components/Toast';
import Modal from './Modal';

export default function DeleteConfirmModal({ deleteHour, onClose }) {
  const { remove, date } = useSales();
  const toast = useToast();

  return (
    <Modal open={deleteHour !== null} onClose={onClose} className="delete-modal-card">
      <div className="delete-modal-icon-wrap">
        <div className="delete-modal-icon">
          <svg width="28" height="28" fill="none" stroke="#dc2626" strokeWidth="1.8" viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            <line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>
          </svg>
        </div>
      </div>
      <div className="delete-modal-title">Xoá bản ghi này?</div>
      <div className="delete-modal-subtitle">Bản ghi giờ {deleteHour}:00 sẽ bị xoá vĩnh viễn</div>
      <div className="delete-modal-actions">
        <button className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>Huỷ bỏ</button>
        <button className="btn delete-modal-btn-confirm" style={{ flex: 1 }} onClick={() => {
          remove(date, deleteHour);
          toast(`Đã xoá bản ghi giờ ${deleteHour}:00`, 'success');
          onClose();
        }}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
          Xác nhận xoá
        </button>
      </div>
    </Modal>
  );
}
