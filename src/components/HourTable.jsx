'use client';
import { useState, useMemo } from 'react';

export default function HourTable({ sales, date, onEdit, onDelete }) {
  const [showAll, setShowAll] = useState(false);

  const { rows, count, totalGTO, totalDisc, totalCash, totalReceipts, maxGTO, addedHours } = useMemo(() => {
    const map = {};
    (sales || []).forEach(s => { map[`${s.sale.date}-${s.sale.hour}`] = s.sale; });

    let maxGTO = 0, count = 0, totalGTO = 0, totalDisc = 0, totalCash = 0, totalReceipts = 0;
    const addedHours = [];

    for (let i = 0; i < 24; i++) {
      const h = String(i).padStart(2, '0');
      const s = map[`${date}-${h}`];
      if (s) addedHours.push(h);
      if (s && parseFloat(s.gto) > 0) {
        count++;
        const gto = parseFloat(s.gto) || 0;
        totalGTO += gto;
        totalDisc += parseFloat(s.discount) || 0;
        totalCash += parseFloat(s.cash) || 0;
        totalReceipts += parseInt(s.receiptcount) || 0;
        maxGTO = Math.max(maxGTO, gto);
      }
    }

    const hoursToRender = showAll
      ? Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
      : addedHours;

    const rows = hoursToRender.map(h => {
      const s = map[`${date}-${h}`];
      return { hour: h, sale: s };
    });

    return { rows, count, totalGTO, totalDisc, totalCash, totalReceipts, maxGTO, addedHours };
  }, [sales, date, showAll]);

  const pct = Math.round((count / 24) * 100);

  if (addedHours.length === 0 && !showAll) {
    return (
      <div>
        <HourProgress count={count} pct={pct} addedCount={0} showAll={showAll} onToggle={() => setShowAll(!showAll)} />
        <div className="hour-empty-state">
          <div className="hour-empty-icon">
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div className="hour-empty-title">Chưa có dữ liệu giờ nào</div>
          <div className="hour-empty-desc">Nhập dữ liệu từng giờ ở form bên trên rồi nhấn <strong>Thêm vào bảng</strong>, hoặc tải file Excel.</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <HourProgress count={count} pct={pct} addedCount={addedHours.length} showAll={showAll} onToggle={() => setShowAll(!showAll)} />
      <div className="hour-table-wrap">
        <table className="hour-table">
          <thead>
            <tr>
              <th>Giờ</th>
              <th className="center">Phiếu</th>
              <th className="right">Doanh thu</th>
              <th className="right">Chiết khấu</th>
              <th className="right">Tiền mặt</th>
              <th>Trạng thái</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ hour, sale }) => {
              const hasData = sale && parseFloat(sale.gto) > 0;
              const inPayload = !!sale;
              const gtoVal = sale ? parseFloat(sale.gto) || 0 : 0;
              const barPct = maxGTO > 0 ? Math.round((gtoVal / maxGTO) * 100) : 0;
              const rowClass = hasData ? 'row-data' : (inPayload ? 'row-empty' : 'row-missing');
              return (
                <tr key={hour} className={rowClass}>
                  <td><span className={`hour-chip ${hasData ? 'hour-chip-active' : ''}`}>{hour}:00</span></td>
                  <td className="mono center">{sale ? sale.receiptcount : <span className="tbl-dash">—</span>}</td>
                  <td className="right">
                    <div className="revenue-cell">
                      <div className="revenue-bar-bg" style={{ width: `${barPct}%` }}></div>
                      <span className="mono revenue-value">
                        {gtoVal > 0 ? gtoVal.toLocaleString('vi-VN') + ' ₫' : (sale ? <span style={{ color: 'var(--text-subtle)' }}>0 ₫</span> : <span style={{ color: 'var(--text-subtle)' }}>—</span>)}
                      </span>
                    </div>
                  </td>
                  <td className="mono right">
                    {sale && parseFloat(sale.discount) > 0 ? parseFloat(sale.discount).toLocaleString('vi-VN') + ' ₫' : (sale ? <span style={{ color: 'var(--text-subtle)' }}>0 ₫</span> : <span style={{ color: 'var(--text-subtle)' }}>—</span>)}
                  </td>
                  <td className="mono right">
                    {sale && parseFloat(sale.cash) > 0 ? parseFloat(sale.cash).toLocaleString('vi-VN') + ' ₫' : (sale ? <span style={{ color: 'var(--text-subtle)' }}>0 ₫</span> : <span style={{ color: 'var(--text-subtle)' }}>—</span>)}
                  </td>
                  <td>
                    {hasData
                      ? <span className="status-badge has-data"><svg width="9" height="9" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg> Có dữ liệu</span>
                      : inPayload
                        ? <span className="status-badge is-empty">— Trống</span>
                        : <span className="status-badge is-missing">✕ Thiếu</span>}
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button className="btn-row-edit" onClick={() => onEdit(hour)}>
                      <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      Sửa
                    </button>
                    <button className="btn-row-delete" onClick={() => onDelete(hour)}>
                      <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                      Xoá
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          {totalGTO > 0 && (
            <tfoot>
              <tr className="total-row">
                <td>Tổng{showAll ? ' / 24h' : ` (${addedHours.length} giờ)`}</td>
                <td className="mono center">{totalReceipts || '—'}</td>
                <td className="mono right" style={{ color: 'var(--primary)' }}>{totalGTO.toLocaleString('vi-VN')} ₫</td>
                <td className="mono right">{totalDisc > 0 ? totalDisc.toLocaleString('vi-VN') + ' ₫' : '—'}</td>
                <td className="mono right">{totalCash > 0 ? totalCash.toLocaleString('vi-VN') + ' ₫' : '—'}</td>
                <td colSpan="2"></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

function HourProgress({ count, pct, addedCount, showAll, onToggle }) {
  return (
    <div className="hour-header-row">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span className="hour-header-title">Dữ liệu theo giờ</span>
        <span className="text-xs text-muted" style={{ fontWeight: 400 }}>
          {addedCount > 0 ? `${addedCount} giờ đã nhập · ${count} giờ có doanh thu` : '0 giờ đã nhập'}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div className="hour-progress-wrap" style={{ minWidth: 160 }}>
          <div className="hour-progress-bar">
            <div className={`hour-progress-fill ${count === 24 ? 'complete' : ''}`} style={{ width: `${pct}%` }}></div>
          </div>
          <span className={`hour-count-badge ${count === 24 ? 'complete' : count > 0 ? 'partial' : 'empty'}`}>{count} / 24</span>
        </div>
        <button className="toggle-hours-btn" onClick={onToggle}>
          <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            {showAll
              ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
              : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>}
          </svg>
          <span>{showAll ? 'Chỉ giờ đã nhập' : 'Hiện tất cả 24 giờ'}</span>
        </button>
      </div>
    </div>
  );
}
