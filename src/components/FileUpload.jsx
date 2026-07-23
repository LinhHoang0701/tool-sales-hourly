'use client';
import { useRef, useState, useCallback } from 'react';
import { parseCSV } from '@/lib/csv';
import { useToast } from './Toast';

export default function FileUpload({ onDataLoaded }) {
  const fileRef = useRef(null);
  const [fileMeta, setFileMeta] = useState(null);
  const [showMapping, setShowMapping] = useState(false);
  const [headers, setHeaders] = useState([]);
  const [rawData, setRawData] = useState([]);
  const toast = useToast();

  const handleFile = useCallback((file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast('File quá lớn! Tối đa 10MB.', 'error');
      return;
    }
    if (!file.name.match(/\.(csv|xls|xlsx)$/i)) {
      toast('Chỉ chấp nhận .csv, .xls, .xlsx', 'error');
      return;
    }
    setFileMeta({ name: file.name });

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        let rows, hdrs;
        if (file.name.endsWith('.csv')) {
          const parsed = parseCSV(evt.target.result);
          rows = parsed.rows;
          hdrs = parsed.headers;
        } else {
          const XLSX = require('xlsx');
          const data = new Uint8Array(evt.target.result);
          const wb = XLSX.read(data, { type: 'array' });
          const ws = wb.Sheets[wb.SheetNames[0]];
          rows = XLSX.utils.sheet_to_json(ws, { raw: false });
          hdrs = rows.length > 0 ? Object.keys(rows[0]) : [];
        }

        setRawData(rows);
        setHeaders(hdrs);
        setFileMeta(prev => ({ ...prev, detail: `${rows.length} dòng dữ liệu — ${hdrs.length} cột` }));

        const timeKey = hdrs.find(k => /thời\s*gian|time|ngày|date|datetime|timestamp|created|order_time|giờ/i.test(k));
        if (!timeKey) {
          setShowMapping(true);
          toast('Không tìm thấy cột thời gian. Vui lòng chọn cột phù hợp.', 'warning');
        } else {
          setShowMapping(false);
          onDataLoaded(rows, timeKey);
          toast('Dữ liệu đã được xử lý thành công!', 'success');
        }
      } catch (err) {
        toast(`Lỗi xử lý file: ${err.message}`, 'error');
      }
    };
    file.name.endsWith('.csv') ? reader.readAsText(file) : reader.readAsArrayBuffer(file);
  }, [onDataLoaded, toast]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleMappingConfirm = useCallback((timeCol) => {
    setShowMapping(false);
    onDataLoaded(rawData, timeCol || null);
    toast('Dữ liệu đã được xử lý thành công!', 'success');
  }, [rawData, onDataLoaded, toast]);

  return (
    <div>
      <div
        className="drop-zone"
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('dragover'); }}
        onDragLeave={(e) => { e.preventDefault(); e.currentTarget.classList.remove('dragover'); }}
        onDrop={handleDrop}
      >
        <div className="drop-icon">
          <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
        </div>
        <p><strong>Bấm để chọn file hoặc kéo thả vào đây</strong></p>
        <p style={{ marginTop: 6 }}>Xuất file từ phần mềm POS của bạn, rồi tải lên đây</p>
        <p style={{ fontSize: 11, color: 'var(--text-subtle)', marginTop: 4 }}>.csv · .xls · .xlsx — tối đa 10 MB</p>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,.xls,.xlsx"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>

      {fileMeta && (
        <div className="file-meta" style={{ marginTop: 12 }}>
          <svg className="file-meta-icon" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
          </svg>
          <div>
            <div className="file-meta-name">{fileMeta.name}</div>
            {fileMeta.detail && <div className="file-meta-detail">{fileMeta.detail}</div>}
          </div>
        </div>
      )}

      {showMapping && (
        <div className="col-map" style={{ marginTop: 12 }}>
          <div className="col-map-title">
            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            Bước thêm: Chọn cột chứa thời gian giao dịch
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, alignItems: 'end' }}>
            <div className="field">
              <label>Cột thời gian trong file</label>
              <select id="timeColumnSelect">
                <option value="">— Phân bổ tất cả vào giờ 00 —</option>
                {headers.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
            <button className="btn btn-outline" onClick={() => {
              const sel = document.getElementById('timeColumnSelect');
              handleMappingConfirm(sel?.value || '');
            }}>Xác nhận</button>
          </div>
        </div>
      )}
    </div>
  );
}
