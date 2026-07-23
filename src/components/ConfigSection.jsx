'use client';
import { useSales } from '@/contexts/SalesContext';
import { useToast } from '@/components/Toast';
import QuickEntryForm from './QuickEntryForm';

export default function ConfigSection() {
  const {
    machineId, setMachineId,
    batchId, setBatchId,
    reportDate, setReportDate,
    vatPercent, setVatPercent,
    vatRegistered, setVatRegistered,
    date, config, sales, addOrUpdate, resetSales, generateEmpty24,
  } = useSales();
  const toast = useToast();

  return (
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

          <QuickEntryForm config={config} sales={sales} onAdd={addOrUpdate} />
        </div>

        <div className="mt-4 btn-group">
          <button className="btn btn-secondary btn-sm" onClick={() => { resetSales(); toast('Form đã được đặt lại.', 'info', 2000); }}>
            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/>
            </svg>
            Đặt lại
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => {
            generateEmpty24({ date, machineid: machineId, batchid: batchId, vatregistered: vatRegistered });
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
  );
}
