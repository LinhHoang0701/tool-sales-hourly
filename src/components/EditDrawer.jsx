'use client';
import { useState, useEffect, useCallback } from 'react';
import { useSales } from '@/contexts/SalesContext';
import { useToast } from '@/components/Toast';
import Drawer from './Drawer';
import VndInput from './VndInput';
import { HOURS } from '@/lib/constants';
import { fmtNum } from '@/lib/format';

export default function EditDrawer({ open, onClose, hour, mode }) {
  const { machineId, batchId, date, vatPercent, vatRegistered, sales, addOrUpdate } = useSales();
  const toast = useToast();

  const [drawerHour, setDrawerHour] = useState(hour || '00');
  const [gto, setGto] = useState(0);
  const [disc, setDisc] = useState(0);
  const [discMode, setDiscMode] = useState('fix');
  const [receipts, setReceipts] = useState(0);
  const [cash, setCash] = useState(0);
  const [atm, setAtm] = useState(0);
  const [visa, setVisa] = useState(0);
  const [others, setOthers] = useState(0);
  const [sc, setSc] = useState(0);
  const [pax, setPax] = useState(0);

  // Initialize form when drawer opens
  useEffect(() => {
    if (!open) return;
    const h = hour || '00';
    setDrawerHour(h);
    setDiscMode('fix');

    const entry = sales.find(s => s.sale.date === date && s.sale.hour === h);
    if (entry) {
      setGto(parseFloat(entry.sale.gto) || 0);
      setDisc(parseFloat(entry.sale.discount) || 0);
      setReceipts(parseInt(entry.sale.receiptcount) || 0);
      setCash(parseFloat(entry.sale.cash) || 0);
      setAtm(parseFloat(entry.sale.atm) || 0);
      setVisa(parseFloat(entry.sale.visa) || 0);
      setOthers(parseFloat(entry.sale.othersamount) || 0);
      setSc(parseFloat(entry.sale.servicecharge) || 0);
      setPax(parseInt(entry.sale.noofpax) || 0);
    } else {
      setGto(0); setDisc(0); setReceipts(0);
      setCash(0); setAtm(0); setVisa(0);
      setOthers(0); setSc(0); setPax(0);
    }
  }, [open, hour, sales, date]);

  const discAmt = discMode === 'pct' ? gto * disc / 100 : disc;
  const vatVal = (gto - discAmt) * vatPercent / 100;

  const handleSave = useCallback(() => {
    const entry = {
      sale: {
        machineid: machineId, batchid: batchId, date, hour: drawerHour,
        receiptcount: String(receipts),
        gto: fmtNum(gto), vat: fmtNum(vatVal), discount: fmtNum(discAmt),
        servicecharge: fmtNum(sc), noofpax: String(pax),
        cash: fmtNum(cash), atm: fmtNum(atm), visa: fmtNum(visa),
        mastercard: '0.00', amex: '0.00', voucher: '0.00',
        othersamount: fmtNum(others), vatregistered: vatRegistered,
      }
    };
    addOrUpdate(entry);
    onClose();
    toast(`Đã lưu dữ liệu giờ ${drawerHour}:00!`, 'success', 2500);
  }, [drawerHour, gto, discAmt, vatVal, receipts, cash, atm, visa, others, sc, pax, machineId, batchId, date, vatRegistered, addOrUpdate, onClose, toast]);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={mode === 'edit' ? `Chỉnh sửa giờ ${drawerHour}:00` : 'Thêm dữ liệu giờ'}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Hủy</button>
          <button className="btn btn-primary" onClick={handleSave}>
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
          <div className="field"><label>Số phiếu</label><input type="number" value={receipts} min="0" onChange={e => setReceipts(Number(e.target.value) || 0)} /></div>
          <div className="field field-vnd"><label>Doanh thu (trước CK) <span className="required">*</span></label><VndInput value={gto} onChange={setGto} /></div>
          <div className="field field-vnd"><label>Chiết khấu</label><VndInput value={disc} onChange={setDisc} /></div>
          <div className="field field-vnd"><label>Thuế VAT (tự tính)</label><VndInput value={vatVal} readOnly style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)', cursor: 'default' }} /></div>
        </div>
      </div>
      <div className="drawer-section">
        <div className="drawer-section-title">Phương thức thanh toán</div>
        <div className="form-grid">
          <div className="field field-vnd"><label>Tiền mặt</label><VndInput value={cash} onChange={setCash} /></div>
          <div className="field field-vnd"><label>ATM</label><VndInput value={atm} onChange={setAtm} /></div>
          <div className="field field-vnd"><label>Visa</label><VndInput value={visa} onChange={setVisa} /></div>
          <div className="field field-vnd"><label>Thanh toán khác</label><VndInput value={others} onChange={setOthers} /></div>
        </div>
      </div>
      <div className="drawer-section">
        <div className="drawer-section-title">F&B (nếu có)</div>
        <div className="form-grid">
          <div className="field field-vnd"><label>Phụ thu dịch vụ</label><VndInput value={sc} onChange={setSc} /></div>
          <div className="field"><label>Số khách</label><input type="number" value={pax} min="0" onChange={e => setPax(Number(e.target.value) || 0)} /></div>
        </div>
      </div>
    </Drawer>
  );
}
