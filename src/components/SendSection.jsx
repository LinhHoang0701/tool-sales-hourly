'use client';
import { useSales } from '@/contexts/SalesContext';
import { useToast } from '@/components/Toast';

export default function SendSection() {
  const { openConfirm } = useSales();
  const toast = useToast();

  const handleOpenConfirm = () => {
    if (!openConfirm()) {
      toast('Chưa có dữ liệu để gửi!', 'warning');
    }
  };

  return (
    <div className="send-section">
      <div>
        <div className="send-section-title">Gửi báo cáo lên hệ thống</div>
        <div className="send-section-hint">
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          Đảm bảo đã đăng nhập và tải đủ 24 giờ trước khi nhấn Gửi
        </div>
      </div>
      <button className="btn btn-primary btn-lg" onClick={handleOpenConfirm} style={{ minWidth: 160 }}>
        <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
        Gửi báo cáo
      </button>
    </div>
  );
}
