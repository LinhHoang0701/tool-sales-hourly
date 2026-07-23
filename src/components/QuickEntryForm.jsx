'use client';
import { useState, useCallback } from 'react';
import VndInput from './VndInput';
import { useToast } from './Toast';
import { fmtNum, formatDateForAPI } from '@/lib/format';
import { HOURS } from '@/lib/constants';

export default function QuickEntryForm({ config, sales, onAdd }) {
  const toast = useToast();
  const [hour, setHour] = useState('00');
  const [receiptCount, setReceiptCount] = useState(0);
  const [gto, setGto] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [discMode, setDiscMode] = useState('fix');
  const [cash, setCash] = useState(0);
  const [atm, setAtm] = useState(0);
  const [visa, setVisa] = useState(0);
  const [mc, setMc] = useState(0);
  const [amex, setAmex] = useState(0);
  const [voucher, setVoucher] = useState(0);
  const [others, setOthers] = useState(0);
  const [sc, setSc] = useState(0);
  const [pax, setPax] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const [showFnB, setShowFnB] = useState(false);

  const discAmt = discMode === 'pct' ? gto * discount / 100 : discount;
  const vatAmt = (gto - discAmt) * (config.vatPercent || 10) / 100;

  const handleAdd = useCallback(() => {
    const date = formatDateForAPI(config.reportDate);
    if (!config.machineId || !config.batchId || !date) {
      toast('Vui lòng điền đủ Mã máy, Số lô và Ngày báo cáo trước!', 'warning');
      return;
    }
    const entry = {
      sale: {
        machineid: config.machineId,
        batchid: config.batchId,
        date,
        hour,
        receiptcount: String(receiptCount),
        gto: fmtNum(gto),
        vat: fmtNum(vatAmt),
        discount: fmtNum(discAmt),
        servicecharge: fmtNum(sc),
        noofpax: String(pax),
        cash: fmtNum(cash),
        atm: fmtNum(atm),
        visa: fmtNum(visa),
        mastercard: fmtNum(mc),
        amex: fmtNum(amex),
        voucher: fmtNum(voucher),
        othersamount: fmtNum(others),
        vatregistered: config.vatRegistered,
      }
    };

    const isUpdate = sales.some(s => s.sale.date === date && s.sale.hour === hour);
    onAdd(entry);

    // Advance to next empty hour
    const used = new Set(sales.filter(s => s.sale.date === date).map(s => s.sale.hour));
    used.add(hour);
    let nextH = null;
    for (let i = parseInt(hour) + 1; i < 24; i++) {
      const h = String(i).padStart(2, '0');
      if (!used.has(h)) { nextH = h; break; }
    }
    if (!nextH) {
      for (let i = 0; i < parseInt(hour); i++) {
        const h = String(i).padStart(2, '0');
        if (!used.has(h)) { nextH = h; break; }
      }
    }
    if (nextH) setHour(nextH);

    // Reset form fields after adding
    setReceiptCount(0); setGto(0); setDiscount(0);
    setCash(0); setAtm(0); setVisa(0); setMc(0);
    setAmex(0); setVoucher(0); setOthers(0); setSc(0); setPax(0);

    toast(isUpdate ? `Đã cập nhật giờ ${hour}:00` : `Đã thêm giờ ${hour}:00 vào bảng!`, 'success', 2500);
  }, [config, hour, receiptCount, gto, vatAmt, discAmt, sc, pax, cash, atm, visa, mc, amex, voucher, others, sales, onAdd, toast]);

  return (
    <div className="config-card">
      <div className="config-card-title">
        <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        Nhập dữ liệu giờ báo cáo
      </div>

      <div className="form-grid">
        <div className="field">
          <label>Giờ báo cáo <span className="required">*</span></label>
          <select value={hour} onChange={e => setHour(e.target.value)}>
            {HOURS.map(h => <option key={h} value={h}>{h}:00</option>)}
          </select>
        </div>
        <div className="field">
          <label>Số phiếu</label>
          <input type="number" value={receiptCount} min="0" onChange={e => setReceiptCount(Number(e.target.value) || 0)} />
        </div>
      </div>

      <div className="form-grid-3">
        <div className="field field-vnd">
          <label>Doanh thu (trước CK) <span className="required">*</span></label>
          <VndInput value={gto} onChange={setGto} />
        </div>
        <div className="field">
          <label>Chiết khấu
            <span className="disc-mode-toggle">
              <button type="button" className={`disc-mode-btn ${discMode === 'fix' ? 'active' : ''}`} onClick={() => setDiscMode('fix')}>₫</button>
              <button type="button" className={`disc-mode-btn ${discMode === 'pct' ? 'active' : ''}`} onClick={() => setDiscMode('pct')}>%</button>
            </span>
          </label>
          <div className={`disc-input-wrap ${discMode === 'pct' ? 'pct-mode' : ''}`}>
            {discMode === 'fix'
              ? <VndInput value={discount} onChange={setDiscount} />
              : <input type="number" value={discount} min="0" max="100" step="0.1" onChange={e => setDiscount(Number(e.target.value) || 0)} />}
          </div>
        </div>
        <div className="field field-vnd">
          <label>Thuế VAT (tự tính)</label>
          <VndInput value={vatAmt} readOnly style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)', cursor: 'default' }} />
        </div>
      </div>

      <div className="mt-2">
        <button className="collapse-btn" onClick={() => setShowPayment(!showPayment)} style={{ padding: '8px 12px', fontSize: 12 }}>
          <span>Phân bổ thanh toán <span className="tag-opt">tuỳ chọn</span></span>
          <svg className={`chevron ${showPayment ? 'open' : ''}`} width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        {showPayment && (
          <div className="collapse-inner" style={{ paddingTop: 10 }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>Mặc định = 0 - hệ thống tự gán toàn bộ vào Tiền mặt.</p>
            <div className="payment-grid-2">
              <div className="payment-item"><label>Tiền mặt</label><VndInput value={cash} onChange={setCash} /></div>
              <div className="payment-item"><label>ATM</label><VndInput value={atm} onChange={setAtm} /></div>
              <div className="payment-item"><label>Visa</label><VndInput value={visa} onChange={setVisa} /></div>
              <div className="payment-item"><label>Mastercard</label><VndInput value={mc} onChange={setMc} /></div>
              <div className="payment-item"><label>Amex</label><VndInput value={amex} onChange={setAmex} /></div>
              <div className="payment-item"><label>Voucher</label><VndInput value={voucher} onChange={setVoucher} /></div>
              <div className="payment-item" style={{ gridColumn: 'span 2' }}><label>Thanh toán khác</label><VndInput value={others} onChange={setOthers} /></div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-2">
        <button className="collapse-btn" onClick={() => setShowFnB(!showFnB)} style={{ padding: '8px 12px', fontSize: 12 }}>
          <span>Thông tin F&amp;B <span className="tag-opt">chỉ F&amp;B</span></span>
          <svg className={`chevron ${showFnB ? 'open' : ''}`} width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        {showFnB && (
          <div className="collapse-inner" style={{ paddingTop: 10 }}>
            <div className="form-grid">
              <div className="field field-vnd"><label>Phụ thu dịch vụ</label><VndInput value={sc} onChange={setSc} /></div>
              <div className="field"><label>Số khách</label><input type="number" value={pax} min="0" onChange={e => setPax(Number(e.target.value) || 0)} /></div>
            </div>
          </div>
        )}
      </div>

      <button className="btn btn-success qe-add-btn" onClick={handleAdd}>
        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Thêm vào bảng
      </button>
    </div>
  );
}
