'use client';
import { useCallback, useState } from 'react';
import { useSales } from '@/contexts/SalesContext';
import { useTokenCtx } from '@/contexts/TokenContext';
import { useToast } from '@/components/Toast';
import Modal from './Modal';
import { submitSalesHourly } from '@/lib/api';
import { formatVND } from '@/lib/format';

export default function ConfirmModal() {
  const {
    showConfirmModal, setShowConfirmModal,
    confirmChecked, setConfirmChecked,
    confirmRows, date, reportDate, machineId, batchId,
  } = useSales();
  const tokenState = useTokenCtx();
  const toast = useToast();

  const [sending, setSending] = useState(false);
  const [apiResult, setApiResult] = useState(null);

  const confirmTotal = confirmRows
    .filter(s => confirmChecked.has(s.sale.hour))
    .reduce((sum, s) => sum + (parseFloat(s.sale.gto) || 0), 0);

  const handleSubmit = useCallback(async () => {
    if (!tokenState.token) {
      toast('Vui lòng đăng nhập trước!', 'warning');
      return;
    }
    const selected = confirmRows.filter(s => confirmChecked.has(s.sale.hour));
    if (selected.length === 0) {
      toast('Chưa chọn bản ghi nào để gửi!', 'warning');
      return;
    }
    setShowConfirmModal(false);
    setSending(true);
    setApiResult(null);
    try {
      let currentToken = tokenState.token;
      let { data, status, ok } = await submitSalesHourly({ sales: selected }, currentToken);

      if (status === 401) {
        toast('Token hết hạn, đang tự động lấy token mới…', 'info', 3000);
        try {
          const refreshed = await tokenState.refresh();
          currentToken = refreshed.access_token;
          ({ data, status, ok } = await submitSalesHourly({ sales: selected }, currentToken));
        } catch (refreshErr) {
          setApiResult({ data: { error: 'Không thể lấy token mới: ' + refreshErr.message }, success: false, status: 401 });
          toast('Lỗi: không thể lấy token mới. Vui lòng đăng nhập lại.', 'error', 6000);
          return;
        }
      }

      const errs = data.errors || [];
      const isErr = !ok || data.status === 'error' || errs.length > 0;
      setApiResult({ data, success: !isErr, status });
      if (isErr) {
        const msg = errs.map(e => e.message || e.status_code).join('; ') || `${status}`;
        toast(`Lỗi: ${msg}`, 'error', 6000);
      } else {
        toast('Báo cáo đã được gửi thành công!', 'success', 6000);
      }
    } catch (err) {
      setApiResult({ data: { error: err.message }, success: false, status: 0 });
      toast(`Lỗi kết nối: ${err.message}`, 'error');
    } finally {
      setSending(false);
    }
  }, [tokenState, confirmRows, confirmChecked, setShowConfirmModal, toast]);

  return (
    <>
      <Modal open={showConfirmModal} onClose={() => setShowConfirmModal(false)} className="confirm-modal-card">
        <div className="confirm-modal-header">
          <div className="confirm-header-left">
            <div className="confirm-header-icon">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </div>
            <div>
              <div className="confirm-header-title">Xác nhận gửi báo cáo</div>
              <div className="confirm-header-meta">
                <span className="confirm-meta-chip">
                  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  {reportDate}
                </span>
                <span className="confirm-meta-chip">
                  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
                  Máy {machineId}
                </span>
                <span className="confirm-meta-chip">
                  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  Lô {batchId}
                </span>
              </div>
            </div>
          </div>
          <button className="btn btn-ghost btn-icon confirm-close-btn" onClick={() => setShowConfirmModal(false)}>
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div className="confirm-modal-body">
          <div className="confirm-stats-grid">
            <div className="confirm-stat-card">
              <div className="confirm-stat-icon-wrap">
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <div className="confirm-stat-content">
                <div className="confirm-stat-label">Khung giờ</div>
                <div className="confirm-stat-value">{confirmChecked.size}<span className="confirm-stat-unit"> / {confirmRows.length}</span></div>
              </div>
            </div>
            <div className="confirm-stat-card confirm-stat-highlight">
              <div className="confirm-stat-icon-wrap">
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              </div>
              <div className="confirm-stat-content">
                <div className="confirm-stat-label">Tổng doanh thu</div>
                <div className="confirm-stat-value">{confirmTotal > 0 ? formatVND(confirmTotal) : '0 ₫'}</div>
              </div>
            </div>
            <div className="confirm-stat-card">
              <div className="confirm-stat-icon-wrap">
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              </div>
              <div className="confirm-stat-content">
                <div className="confirm-stat-label">Có dữ liệu</div>
                <div className="confirm-stat-value">{confirmRows.filter(s => parseFloat(s.sale.gto) > 0).length}<span className="confirm-stat-unit"> giờ</span></div>
              </div>
            </div>
          </div>

          {confirmRows.length < 24 && (
            <div className="confirm-warning-bar">
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              <span>Thiếu <strong>{24 - confirmRows.length}</strong> giờ — API có thể báo lỗi nếu không đủ 24 dòng</span>
            </div>
          )}

          <div className="confirm-table-section">
            <div className="confirm-table-toolbar">
              <label className="confirm-select-all">
                <input type="checkbox" checked={confirmRows.length > 0 && confirmChecked.size === confirmRows.length} onChange={e => setConfirmChecked(e.target.checked ? new Set(confirmRows.map(s => s.sale.hour)) : new Set())} />
                <span>Chọn tất cả</span>
              </label>
              <span className="confirm-sel-count">{confirmChecked.size} đã chọn</span>
            </div>
            <div className="confirm-table-wrap">
              <table className="confirm-table">
                <thead>
                  <tr>
                    <th className="col-check"></th>
                    <th className="col-hour">Giờ</th>
                    <th className="col-receipts">Phiếu</th>
                    <th className="col-revenue">Doanh thu</th>
                    <th className="col-status">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {confirmRows.map(s => {
                    const hasData = parseFloat(s.sale.gto) > 0;
                    const isChecked = confirmChecked.has(s.sale.hour);
                    return (
                      <tr key={s.sale.hour} className={`confirm-row ${hasData ? 'has-data' : 'no-data'} ${isChecked ? 'is-checked' : ''}`}>
                        <td className="col-check"><input type="checkbox" checked={isChecked} onChange={e => {
                          const next = new Set(confirmChecked);
                          e.target.checked ? next.add(s.sale.hour) : next.delete(s.sale.hour);
                          setConfirmChecked(next);
                        }} /></td>
                        <td className="col-hour mono">{s.sale.hour}:00</td>
                        <td className="col-receipts mono">{s.sale.receiptcount}</td>
                        <td className="col-revenue mono">{hasData ? parseFloat(s.sale.gto).toLocaleString('vi-VN') + ' ₫' : '—'}</td>
                        <td className="col-status">{hasData ? <span className="confirm-badge confirm-badge-ok">Có dữ liệu</span> : <span className="confirm-badge confirm-badge-empty">Trống</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        <div className="confirm-modal-footer">
          <button className="btn btn-secondary" onClick={() => setShowConfirmModal(false)}>
            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
            Quay lại
          </button>
          <button className="btn btn-primary btn-lg confirm-submit-btn" disabled={confirmChecked.size === 0 || sending} onClick={handleSubmit}>
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            {sending ? 'Đang gửi…' : `Gửi ${confirmChecked.size} bản ghi`}
            {sending && <span className="spinner"></span>}
          </button>
        </div>
      </Modal>

      {/* API Result shown after modal closes */}
      {apiResult && (
        <div className={`api-result ${apiResult.success ? 'success' : 'error'}`}>
          <div className="api-result-header">
            {apiResult.success ? (
              <><svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg><span>Gửi thành công!</span></>
            ) : (
              <><svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg><span>Gửi thất bại — {apiResult.status}</span></>
            )}
          </div>
          <div className="code-block" style={{ borderRadius: 0 }}>
            <div className="code-toolbar"><span className="code-lang">Phản hồi từ máy chủ</span></div>
            <pre>{JSON.stringify(apiResult.data, null, 2)}</pre>
          </div>
        </div>
      )}

      {sending && (
        <div className="global-loader">
          <div className="global-loader-card">
            <div className="global-loader-spinner"></div>
            <div className="global-loader-msg">Đang gửi báo cáo…</div>
          </div>
        </div>
      )}
    </>
  );
}
