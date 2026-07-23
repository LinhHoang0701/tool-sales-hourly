'use client';
import { useState, useCallback } from 'react';
import { useSales } from '@/contexts/SalesContext';
import { useTokenCtx } from '@/contexts/TokenContext';
import { useTheme } from '@/hooks/useTheme';
import Header from './Header';
import StepIndicator from './StepIndicator';
import ConfigSection from './ConfigSection';
import DataEntrySection from './DataEntrySection';
import HourTable from './HourTable';
import SendSection from './SendSection';
import ConfirmModal from './ConfirmModal';
import EditDrawer from './EditDrawer';
import DeleteConfirmModal from './DeleteConfirmModal';
import RenewTokenModal from './RenewTokenModal';
import RestoreDataModal from './RestoreDataModal';

export default function AppShell() {
  const { dark, toggle: toggleTheme } = useTheme();
  const tokenState = useTokenCtx();
  const { sales, date } = useSales();

  const currentStep = tokenState.token ? (sales.length > 0 ? 3 : 2) : 1;

  // Drawer state
  const [drawerState, setDrawerState] = useState({ open: false, hour: null, mode: 'add' });
  const [deleteHour, setDeleteHour] = useState(null);

  const openEditDrawer = useCallback((hour) => {
    const entry = sales.find(s => s.sale.date === date && s.sale.hour === hour);
    setDrawerState({ open: true, hour, mode: entry ? 'edit' : 'add' });
  }, [sales, date]);

  return (
    <>
      <Header dark={dark} onToggleTheme={toggleTheme} />
      <RestoreDataModal />
      <RenewTokenModal />
      <DeleteConfirmModal deleteHour={deleteHour} onClose={() => setDeleteHour(null)} />
      <EditDrawer
        open={drawerState.open}
        onClose={() => setDrawerState({ open: false, hour: null, mode: 'add' })}
        hour={drawerState.hour}
        mode={drawerState.mode}
      />

      {tokenState.loading && (
        <div className="global-loader">
          <div className="global-loader-card">
            <div className="global-loader-spinner"></div>
            <div className="global-loader-msg">Đang đăng nhập…</div>
          </div>
        </div>
      )}

      <div className="container">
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
        <ConfigSection />

        <DataEntrySection onEditHour={openEditDrawer} />

        {/* Hour Table + Send Section grouped under section 2 */}
        <div className="section">
          <div className="section-body">
            <HourTable sales={sales} date={date} onEdit={openEditDrawer} onDelete={setDeleteHour} />

            {/* For Developer — payload preview below table */}
            {sales.filter(s => s.sale.date === date).length > 0 && (
              <details className="dev-payload-details" style={{ marginTop: 16 }}>
                <summary className="dev-payload-summary">
                  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
                  </svg>
                  For Developer — JSON Payload
                </summary>
                <div className="code-block" style={{ borderRadius: 0, margin: 0, border: 'none' }}>
                  <div className="code-toolbar"><span className="code-lang">Request Body</span></div>
                  <pre style={{ maxHeight: 400, overflow: 'auto', fontSize: 11 }}>{JSON.stringify(
                    { sales: sales.filter(s => s.sale.date === date) },
                    null, 2
                  )}</pre>
                </div>
              </details>
            )}

            <div className="divider"></div>
            <SendSection />
            <ConfirmModal />
          </div>
        </div>
      </div>
    </>
  );
}
