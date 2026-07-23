'use client';
import { useState, useCallback } from 'react';
import { ToastProvider, useToast } from '@/components/Toast';
import Header from '@/components/Header';
import StepIndicator from '@/components/StepIndicator';
import QuickEntryForm from '@/components/QuickEntryForm';
import FileUpload from '@/components/FileUpload';
import HourTable from '@/components/HourTable';
import Modal from '@/components/Modal';
import Drawer from '@/components/Drawer';
import VndInput from '@/components/VndInput';
import { useTheme } from '@/hooks/useTheme';
import { useToken } from '@/hooks/useToken';
import { useSalesData } from '@/hooks/useSalesData';
import { submitSalesHourly } from '@/lib/api';
import { fmtNum, formatDateForAPI, formatVND } from '@/lib/format';
import { HOURS, DEFAULT_MACHINE_ID, DEFAULT_BATCH_ID, DEFAULT_VAT_PERCENT } from '@/lib/constants';

function AppContent() {
  const toast = useToast();
  const { dark, toggle: toggleTheme } = useTheme();
  const tokenState = useToken();
  const salesData = useSalesData();

  // Config state
  const [machineId, setMachineId] = useState(DEFAULT_MACHINE_ID);
  const [batchId, setBatchId] = useState(DEFAULT_BATCH_ID);
  const [reportDate, setReportDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [vatPercent, setVatPercent] = useState(DEFAULT_VAT_PERCENT);
  const [vatRegistered, setVatRegistered] = useState('Y');

  // UI state
  const [activeTab, setActiveTab] = useState('upload');
  const [sending, setSending] = useState(false);
  const [apiResult, setApiResult] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmChecked, setConfirmChecked] = useState(new Set());
  const [deleteHour, setDeleteHour] = useState(null);
  const [drawerState, setDrawerState] = useState({ open: false, hour: null, mode: 'add' });

  // Drawer form state
  const [drawerGto, setDrawerGto] = useState(0);
  const [drawerDisc, setDrawerDisc] = useState(0);
  const [drawerDiscMode, setDrawerDiscMode] = useState('fix');
  const [drawerReceipts, setDrawerReceipts] = useState(0);
  const [drawerCash, setDrawerCash] = useState(0);
  const [drawerAtm, setDrawerAtm] = useState(0);
  const [drawerVisa, setDrawerVisa] = useState(0);
  const [drawerOthers, setDrawerOthers] = useState(0);
  const [drawerSc, setDrawerSc] = useState(0);
  const [drawerPax, setDrawerPax] = useState(0);
  const [drawerHour, setDrawerHour] = useState('00');

  const config = { machineId, batchId, reportDate, vatPercent, vatRegistered };
  const date = formatDateForAPI(reportDate);
  const currentStep = tokenState.token ? (salesData.sales.length > 0 ? 3 : 2) : 1;

  // File upload data processing
  const handleFileData = useCallback((raw, timeKey) => {
    const hd = {};
    for (let i = 0; i < 24; i++) hd[String(i).padStart(2, '0')] = { receiptcount: 0, gto: 0, discount: 0 };

    raw.forEach(order => {
      const sale = Number(order['Tổng tiền'] || order['Total'] || order['Amount'] || order['Subtotal'] || order['Doanh thu'] || 0);
      const disc = Number(order['CK đơn hàng(VNĐ)'] || order['Discount'] || order['Chiết khấu'] || order['Giảm giá'] || 0);
      let hour = '00';
      if (timeKey && order[timeKey]) {
        const ts = order[timeKey].toString();
        let dt = null;
        if (ts.match(/\d{1,2}\/\d{1,2}\/\d{4}\s+\d{1,2}:\d{2}/)) {
          const [dp, tp = '00:00'] = ts.split(' ');
          const [d, m, y] = dp.split('/');
          dt = new Date(`${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}T${tp}`);
        } else if (ts.match(/\d{4}-\d{2}-\d{2}/)) {
          dt = new Date(ts);
        } else if (ts.match(/^\d{1,2}:\d{2}/)) {
          const now = new Date();
          dt = new Date(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}T${ts}`);
        } else {
          dt = new Date(ts);
        }
        if (dt && !isNaN(dt.getTime())) {
          const h = dt.getHours();
          if (h >= 0 && h <= 23) hour = String(h).padStart(2, '0');
        }
      }
      if (sale > 0 || disc > 0) {
        hd[hour].receiptcount += 1;
        hd[hour].gto += sale;
        hd[hour].discount += disc;
      }
    });

    const salesArr = HOURS.map(hour => {
      const d = hd[hour];
      const vatVal = (d.gto - d.discount) * vatPercent / 100;
      return {
        sale: {
          machineid: machineId, batchid: batchId, date, hour,
          receiptcount: String(d.receiptcount),
          gto: fmtNum(d.gto), vat: fmtNum(vatVal), discount: fmtNum(d.discount),
          servicecharge: '0.00', noofpax: '0',
          cash: fmtNum(d.gto), atm: '0.00', visa: '0.00',
          mastercard: '0.00', amex: '0.00', voucher: '0.00',
          othersamount: '0.00', vatregistered: vatRegistered,
        }
      };
    });
    salesData.setFromPayload(salesArr);
  }, [machineId, batchId, date, vatPercent, vatRegistered, salesData]);

  // Open send confirmation
  const openConfirm = useCallback(() => {
    const forDate = salesData.getForDate(date);
    if (forDate.length === 0) {
      toast('Chưa có dữ liệu để gửi!', 'warning');
      return;
    }
    setConfirmChecked(new Set(forDate.map(s => s.sale.hour)));
    setShowConfirmModal(true);
  }, [salesData, date, toast]);

  // Submit
  const handleSubmit = useCallback(async () => {
    if (!tokenState.token) {
      toast('Vui lòng đăng nhập trước!', 'warning');
      return;
    }
    const selected = salesData.getForDate(date).filter(s => confirmChecked.has(s.sale.hour));
    if (selected.length === 0) {
      toast('Chưa chọn bản ghi nào để gửi!', 'warning');
      return;
    }
    setShowConfirmModal(false);
    setSending(true);
    setApiResult(null);
    try {
      const { data, status, ok } = await submitSalesHourly({ sales: selected }, tokenState.token);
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
  }, [tokenState.token, salesData, date, confirmChecked, toast]);

  // Edit entry via drawer
  const openEditDrawer = useCallback((hour) => {
    const entry = salesData.sales.find(s => s.sale.date === date && s.sale.hour === hour);
    setDrawerHour(hour);
    if (entry) {
      setDrawerGto(parseFloat(entry.sale.gto) || 0);
      setDrawerDisc(parseFloat(entry.sale.discount) || 0);
      setDrawerReceipts(parseInt(entry.sale.receiptcount) || 0);
      setDrawerCash(parseFloat(entry.sale.cash) || 0);
      setDrawerAtm(parseFloat(entry.sale.atm) || 0);
      setDrawerVisa(parseFloat(entry.sale.visa) || 0);
      setDrawerOthers(parseFloat(entry.sale.othersamount) || 0);
      setDrawerSc(parseFloat(entry.sale.servicecharge) || 0);
      setDrawerPax(parseInt(entry.sale.noofpax) || 0);
    } else {
      setDrawerGto(0); setDrawerDisc(0); setDrawerReceipts(0);
      setDrawerCash(0); setDrawerAtm(0); setDrawerVisa(0);
      setDrawerOthers(0); setDrawerSc(0); setDrawerPax(0);
    }
    setDrawerDiscMode('fix');
    setDrawerState({ open: true, hour, mode: entry ? 'edit' : 'add' });
  }, [salesData, date]);

  const saveDrawer = useCallback(() => {
    const discAmt = drawerDiscMode === 'pct' ? drawerGto * drawerDisc / 100 : drawerDisc;
    const vatVal = (drawerGto - discAmt) * vatPercent / 100;
    const entry = {
      sale: {
        machineid: machineId, batchid: batchId, date, hour: drawerHour,
        receiptcount: String(drawerReceipts),
        gto: fmtNum(drawerGto), vat: fmtNum(vatVal), discount: fmtNum(discAmt),
        servicecharge: fmtNum(drawerSc), noofpax: String(drawerPax),
        cash: fmtNum(drawerCash), atm: fmtNum(drawerAtm), visa: fmtNum(drawerVisa),
        mastercard: '0.00', amex: '0.00', voucher: '0.00',
        othersamount: fmtNum(drawerOthers), vatregistered: vatRegistered,
      }
    };
    salesData.addOrUpdate(entry);
    setDrawerState({ open: false, hour: null, mode: 'add' });
    toast(`Đã lưu dữ liệu giờ ${drawerHour}:00!`, 'success', 2500);
  }, [drawerHour, drawerGto, drawerDisc, drawerDiscMode, drawerReceipts, drawerCash, drawerAtm, drawerVisa, drawerOthers, drawerSc, drawerPax, machineId, batchId, date, vatPercent, vatRegistered, salesData, toast]);

  // Confirm modal data
  const confirmRows = salesData.getForDate(date).sort((a, b) => a.sale.hour.localeCompare(b.sale.hour));
  const confirmTotal = confirmRows.filter(s => confirmChecked.has(s.sale.hour)).reduce((sum, s) => sum + (parseFloat(s.sale.gto) || 0), 0);

  return (
    <>
      <Header dark={dark} onToggleTheme={toggleTheme} token={tokenState.token} formatCountdown={tokenState.formatCountdown} secsLeft={tokenState.secsLeft} />

      {/* Renew Token Modal */}
      <Modal open={tokenState.showRenewModal} onClose={() => tokenState.setShowRenewModal(false)} className="modal-card">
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
          {tokenState.error && <div className="modal-error">{tokenState.error}</div>}
        </div>
        <div className="modal-footer">
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={tokenState.loading} onClick={tokenState.refresh}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/>
            </svg>
            {tokenState.loading ? 'Đang lấy token…' : 'Lấy token mới'}
            {tokenState.loading && <span className="spinner"></span>}
          </button>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={deleteHour !== null} onClose={() => setDeleteHour(null)} className="delete-modal-card">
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
          <button className="btn btn-secondary" onClick={() => setDeleteHour(null)} style={{ flex: 1 }}>Huỷ bỏ</button>
          <button className="btn delete-modal-btn-confirm" style={{ flex: 1 }} onClick={() => {
            salesData.remove(date, deleteHour);
            toast(`Đã xoá bản ghi giờ ${deleteHour}:00`, 'success');
            setDeleteHour(null);
          }}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
            Xác nhận xoá
          </button>
        </div>
      </Modal>

      {/* Send Confirmation Modal */}
      <Modal open={showConfirmModal} onClose={() => setShowConfirmModal(false)} className="confirm-modal-card">
        <div className="confirm-modal-header">
          <div className="modal-logo" style={{ background: '#eff6ff' }}>
            <svg width="22" height="22" fill="none" stroke="#3b82f6" strokeWidth="2" viewBox="0 0 24 24">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div className="modal-title">Xác nhận gửi báo cáo</div>
            <div className="modal-subtitle">Ngày {reportDate} · Máy {machineId} · Lô {batchId}</div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={() => setShowConfirmModal(false)}>
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <div className="confirm-modal-body">
          <div className="confirm-stats-row">
            <div className="confirm-stat-card"><div className="confirm-stat-icon">📌</div><div><div className="confirm-stat-label">Đã chọn</div><div className="confirm-stat-value">{confirmChecked.size} / {confirmRows.length} giờ</div></div></div>
            <div className="confirm-stat-card is-primary"><div className="confirm-stat-icon" style={{ color: 'white', fontWeight: 700 }}>₫</div><div><div className="confirm-stat-label">Tổng doanh thu</div><div className="confirm-stat-value">{confirmTotal > 0 ? confirmTotal.toLocaleString('vi-VN') + ' ₫' : '0 ₫'}</div></div></div>
          </div>
          {confirmRows.length < 24 && (
            <div className="infobox danger" style={{ marginTop: 12 }}>
              <div className="infobox-title">Thiếu {24 - confirmRows.length} giờ — API có thể báo lỗi</div>
            </div>
          )}
          <div className="confirm-table-wrap" style={{ marginTop: 12 }}>
            <table className="hour-table">
              <thead>
                <tr>
                  <th style={{ width: 36 }}><input type="checkbox" checked={confirmChecked.size === confirmRows.length} onChange={e => setConfirmChecked(e.target.checked ? new Set(confirmRows.map(s => s.sale.hour)) : new Set())} /></th>
                  <th>Giờ</th>
                  <th className="center">Phiếu</th>
                  <th className="right">Doanh thu</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {confirmRows.map(s => {
                  const hasData = parseFloat(s.sale.gto) > 0;
                  return (
                    <tr key={s.sale.hour} className={hasData ? 'row-data' : 'row-empty'}>
                      <td><input type="checkbox" checked={confirmChecked.has(s.sale.hour)} onChange={e => {
                        const next = new Set(confirmChecked);
                        e.target.checked ? next.add(s.sale.hour) : next.delete(s.sale.hour);
                        setConfirmChecked(next);
                      }} /></td>
                      <td className="mono">{s.sale.hour}:00</td>
                      <td className="mono center">{s.sale.receiptcount}</td>
                      <td className="mono right">{hasData ? parseFloat(s.sale.gto).toLocaleString('vi-VN') + ' ₫' : '0 ₫'}</td>
                      <td>{hasData ? <span className="status-badge has-data">Có dữ liệu</span> : <span className="status-badge is-empty">Trống</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div className="confirm-modal-footer">
          <button className="btn btn-secondary" onClick={() => setShowConfirmModal(false)}>Kiểm tra lại</button>
          <button className="btn btn-primary btn-lg" disabled={confirmChecked.size === 0 || sending} onClick={handleSubmit}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            {sending ? 'Đang gửi…' : 'Gửi báo cáo'}
            {sending && <span className="spinner"></span>}
          </button>
        </div>
      </Modal>

      {/* Edit/Add Drawer */}
      <Drawer
        open={drawerState.open}
        onClose={() => setDrawerState({ open: false, hour: null, mode: 'add' })}
        title={drawerState.mode === 'edit' ? `Chỉnh sửa giờ ${drawerHour}:00` : 'Thêm dữ liệu giờ'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDrawerState({ open: false, hour: null, mode: 'add' })}>Hủy</button>
            <button className="btn btn-primary" onClick={saveDrawer}>
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                <polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>
              </svg>
              Lưu dữ liệu
            </button>
          </>
        }
      >
        <div className="drawer-section">
          <div className="drawer-section-title">Khung giờ</div>
          <div className="field">
            <label>Giờ trong ngày <span className="required">*</span></label>
            <select value={drawerHour} onChange={e => setDrawerHour(e.target.value)}>
              {HOURS.map(h => <option key={h} value={h}>{h}:00</option>)}
            </select>
          </div>
        </div>
        <div className="drawer-section">
          <div className="drawer-section-title">Doanh thu</div>
          <div className="form-grid">
            <div className="field"><label>Số phiếu</label><input type="number" value={drawerReceipts} min="0" onChange={e => setDrawerReceipts(Number(e.target.value) || 0)} /></div>
            <div className="field field-vnd"><label>Doanh thu (trước CK) <span className="required">*</span></label><VndInput value={drawerGto} onChange={setDrawerGto} /></div>
            <div className="field field-vnd"><label>Chiết khấu</label><VndInput value={drawerDisc} onChange={setDrawerDisc} /></div>
            <div className="field field-vnd"><label>Thuế VAT (tự tính)</label><VndInput value={(drawerGto - drawerDisc) * vatPercent / 100} readOnly style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)', cursor: 'default' }} /></div>
          </div>
        </div>
        <div className="drawer-section">
          <div className="drawer-section-title">Phương thức thanh toán</div>
          <div className="form-grid">
            <div className="field field-vnd"><label>Tiền mặt</label><VndInput value={drawerCash} onChange={setDrawerCash} /></div>
            <div className="field field-vnd"><label>ATM</label><VndInput value={drawerAtm} onChange={setDrawerAtm} /></div>
            <div className="field field-vnd"><label>Visa</label><VndInput value={drawerVisa} onChange={setDrawerVisa} /></div>
            <div className="field field-vnd"><label>Thanh toán khác</label><VndInput value={drawerOthers} onChange={setDrawerOthers} /></div>
          </div>
        </div>
        <div className="drawer-section">
          <div className="drawer-section-title">F&B (nếu có)</div>
          <div className="form-grid">
            <div className="field field-vnd"><label>Phụ thu dịch vụ</label><VndInput value={drawerSc} onChange={setDrawerSc} /></div>
            <div className="field"><label>Số khách</label><input type="number" value={drawerPax} min="0" onChange={e => setDrawerPax(Number(e.target.value) || 0)} /></div>
          </div>
        </div>
      </Drawer>

      {/* Loading overlay */}
      {(sending || tokenState.loading) && (
        <div className="global-loader">
          <div className="global-loader-card">
            <div className="global-loader-spinner"></div>
            <div className="global-loader-msg">{sending ? 'Đang gửi báo cáo…' : 'Đang đăng nhập…'}</div>
          </div>
        </div>
      )}

      <div className="container">
        {/* Welcome banner */}
        <div className="welcome-banner">
          <svg width="20" height="20" fill="none" stroke="var(--primary)" strokeWidth="2" viewBox="0 0 24 24" style={{ flexShrink: 0 }}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: 13, marginBottom: 4 }}>Hướng dẫn sử dụng nhanh</div>
            <div className="welcome-steps">
              <span className="ws-chip">1 · Điền ngày &amp; mã máy</span>
              <span className="ws-arr">→</span>
              <span className="ws-chip">2 · Upload file Excel</span>
              <span className="ws-arr">→</span>
              <span className="ws-chip">✓ Nhấn Gửi báo cáo</span>
            </div>
          </div>
        </div>

        <StepIndicator currentStep={currentStep} />

        {/* Section 1: Config */}
        <div className="section">
          <div className="section-header">
            <div className="section-title">
              <div className="section-badge">1</div>
              <div>
                <span className="section-name">Thông tin báo cáo</span>
                <div className="section-subtitle">Điền thông tin cơ bản và nhập dữ liệu từng giờ</div>
              </div>
            </div>
          </div>
          <div className="section-body">
            <div className="form-grid" style={{ gap: 20, alignItems: 'start' }}>
              {/* Left: Config */}
              <div className="config-card">
                <div className="config-card-title">
                  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
                  Thông tin cơ bản
                </div>
                <div className="field">
                  <label>Mã máy POS <span className="required">*</span></label>
                  <input type="text" value={machineId} onChange={e => setMachineId(e.target.value)} />
                  <span className="field-hint">Do quản trị viên cấp — không tự sửa</span>
                </div>
                <div className="field">
                  <label>Số lô (ZReport) <span className="required">*</span></label>
                  <input type="text" value={batchId} onChange={e => setBatchId(e.target.value)} />
                  <span className="field-hint">Thứ tự lần đóng Z-Report trong ngày</span>
                </div>
                <div className="field">
                  <label>Ngày báo cáo <span className="required">*</span></label>
                  <input type="date" value={reportDate} onChange={e => setReportDate(e.target.value)} />
                  <span className="field-hint">Ngày cần gửi (thường là hôm qua)</span>
                </div>
                <div className="field">
                  <label>Thuế VAT (%) <span className="required">*</span></label>
                  <input type="number" value={vatPercent} step="0.1" min="0" max="100" onChange={e => setVatPercent(Number(e.target.value) || 10)} />
                </div>
                <div className="field">
                  <label>Đã đăng ký VAT</label>
                  <select value={vatRegistered} onChange={e => setVatRegistered(e.target.value)}>
                    <option value="Y">Có (Y)</option>
                    <option value="N">Không (N)</option>
                  </select>
                </div>
              </div>

              {/* Right: Quick Entry */}
              <QuickEntryForm config={config} sales={salesData.sales} onAdd={salesData.addOrUpdate} />
            </div>

            <div className="mt-4 btn-group">
              <button className="btn btn-secondary btn-sm" onClick={() => { salesData.reset(); toast('Form đã được đặt lại.', 'info', 2000); }}>
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/>
                </svg>
                Đặt lại
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => {
                salesData.generateEmpty24({ date, machineid: machineId, batchid: batchId, vatregistered: vatRegistered });
                toast(`Đã tạo 24 giờ trống cho ngày ${date}.`, 'success');
              }}>
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                </svg>
                Tạo 24h trống
              </button>
            </div>
          </div>
        </div>

        {/* Section 2: Upload & Send */}
        <div className="section">
          <div className="section-header">
            <div className="section-title">
              <div className="section-badge">2</div>
              <div>
                <span className="section-name">Tải dữ liệu &amp; Gửi báo cáo</span>
                <div className="section-subtitle">Upload file từ hệ thống POS để tự động tổng hợp và gửi</div>
              </div>
            </div>
          </div>
          <div className="section-body">
            {/* Tabs */}
            <div className="tabs">
              <div className={`tab ${activeTab === 'upload' ? 'active' : ''}`} onClick={() => setActiveTab('upload')}>
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                Tải file Excel <span className="tag-rec">Nên dùng</span>
              </div>
              <div className={`tab ${activeTab === 'manual' ? 'active' : ''}`} onClick={() => setActiveTab('manual')}>
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Nhập tay <span className="tag-opt">nâng cao</span>
              </div>
            </div>

            {/* Upload Tab */}
            {activeTab === 'upload' && (
              <div className="tab-panel active">
                <FileUpload onDataLoaded={handleFileData} />
              </div>
            )}

            {/* Manual Tab */}
            {activeTab === 'manual' && (
              <div className="tab-panel active">
                <div className="infobox danger mb-4">
                  <div className="infobox-title">Chú ý: phải có đủ 24 dòng (giờ 00–23)</div>
                  <p>API sẽ báo lỗi nếu thiếu bất kỳ giờ nào. Nhấn <strong>Tự động bổ sung giờ trống</strong> để lấp nhanh các giờ chưa có số liệu.</p>
                </div>
                <div className="btn-group mb-4">
                  <button className="btn btn-primary" onClick={() => openEditDrawer('00')}>
                    <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    Thêm dữ liệu giờ
                  </button>
                  <button className="btn btn-secondary" onClick={() => {
                    salesData.fillMissing({ date, machineid: machineId, batchid: batchId, vatregistered: vatRegistered });
                    toast('Đã bổ sung giờ trống vào payload.', 'success');
                  }}>
                    <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                    </svg>
                    Tự động bổ sung giờ trống
                  </button>
                </div>
              </div>
            )}

            {/* Hour Table */}
            <HourTable sales={salesData.sales} date={date} onEdit={openEditDrawer} onDelete={setDeleteHour} />

            {/* Send section */}
            <div className="divider"></div>
            <div className="send-section">
              <div>
                <div className="send-section-title">Gửi báo cáo lên hệ thống</div>
                <div className="send-section-hint">
                  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  Đảm bảo đã đăng nhập và tải đủ 24 giờ trước khi nhấn Gửi
                </div>
              </div>
              <button className="btn btn-primary btn-lg" onClick={openConfirm} disabled={sending} style={{ minWidth: 160 }}>
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
                {sending ? 'Đang gửi…' : 'Gửi báo cáo'}
                {sending && <span className="spinner"></span>}
              </button>
            </div>

            {/* API Result */}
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
          </div>
        </div>
      </div>
    </>
  );
}

export default function Page() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
