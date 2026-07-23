'use client';
import { useState } from 'react';
import { useSales } from '@/contexts/SalesContext';
import { useToast } from '@/components/Toast';
import FileUpload from './FileUpload';

export default function DataEntrySection({ onEditHour }) {
  const [activeTab, setActiveTab] = useState('upload');
  const { date, machineId, batchId, vatRegistered, fillMissing, handleFileData } = useSales();
  const toast = useToast();

  return (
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

        {activeTab === 'upload' && (
          <div className="tab-panel active">
            <FileUpload onDataLoaded={handleFileData} />
          </div>
        )}

        {activeTab === 'manual' && (
          <div className="tab-panel active">
            <div className="infobox danger mb-4">
              <div className="infobox-title">Chú ý: phải có đủ 24 dòng (giờ 00–23)</div>
              <p>API sẽ báo lỗi nếu thiếu bất kỳ giờ nào. Nhấn <strong>Tự động bổ sung giờ trống</strong> để lấp nhanh các giờ chưa có số liệu.</p>
            </div>
            <div className="btn-group mb-4">
              <button className="btn btn-primary" onClick={() => onEditHour('00')}>
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Thêm dữ liệu giờ
              </button>
              <button className="btn btn-secondary" onClick={() => {
                fillMissing({ date, machineid: machineId, batchid: batchId, vatregistered: vatRegistered });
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
      </div>
    </div>
  );
}
