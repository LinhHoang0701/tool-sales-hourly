'use client';
import { createContext, useContext, useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { useSalesData } from '@/hooks/useSalesData';
import { formatDateForAPI, fmtNum } from '@/lib/format';
import { HOURS, DEFAULT_MACHINE_ID, DEFAULT_BATCH_ID, DEFAULT_VAT_PERCENT } from '@/lib/constants';

const SalesContext = createContext(null);

const LS_SALES = 'pos_sales_data';
const LS_CONFIG = 'pos_config';

function loadSaved() {
  try {
    const raw = localStorage.getItem(LS_SALES);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

function loadConfig() {
  try {
    const raw = localStorage.getItem(LS_CONFIG);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

export function SalesProvider({ children }) {
  const savedConfig = useRef(loadConfig());

  const [machineId, setMachineId] = useState(savedConfig.current?.machineId || DEFAULT_MACHINE_ID);
  const [batchId, setBatchId] = useState(savedConfig.current?.batchId || DEFAULT_BATCH_ID);
  const [reportDate, setReportDate] = useState(savedConfig.current?.reportDate || (() => new Date().toISOString().slice(0, 10)));
  const [vatPercent, setVatPercent] = useState(savedConfig.current?.vatPercent ?? DEFAULT_VAT_PERCENT);
  const [vatRegistered, setVatRegistered] = useState(savedConfig.current?.vatRegistered || 'Y');

  const salesData = useSalesData();
  const date = formatDateForAPI(reportDate);

  // Restore modal state
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const pendingRestore = useRef(null);

  // On mount: check if there's saved sales data to restore
  useEffect(() => {
    const saved = loadSaved();
    if (saved && saved.length > 0) {
      pendingRestore.current = saved;
      setShowRestoreModal(true);
    }
  }, []);

  const restoreData = useCallback(() => {
    if (pendingRestore.current) {
      salesData.setFromPayload(pendingRestore.current);
      pendingRestore.current = null;
    }
    setShowRestoreModal(false);
  }, [salesData]);

  const discardData = useCallback(() => {
    pendingRestore.current = null;
    localStorage.removeItem(LS_SALES);
    setShowRestoreModal(false);
  }, []);

  // Persist sales to localStorage whenever they change
  useEffect(() => {
    if (salesData.sales.length > 0) {
      localStorage.setItem(LS_SALES, JSON.stringify(salesData.sales));
    } else {
      localStorage.removeItem(LS_SALES);
    }
  }, [salesData.sales]);

  // Persist config to localStorage
  useEffect(() => {
    localStorage.setItem(LS_CONFIG, JSON.stringify({ machineId, batchId, reportDate, vatPercent, vatRegistered }));
  }, [machineId, batchId, reportDate, vatPercent, vatRegistered]);

  // Warn on page refresh/close if there's data
  useEffect(() => {
    const handler = (e) => {
      if (salesData.sales.length > 0) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [salesData.sales]);

  // Confirm modal state
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmChecked, setConfirmChecked] = useState(new Set());

  const confirmRows = useMemo(
    () => salesData.sales
      .filter(s => s.sale.date === date)
      .sort((a, b) => a.sale.hour.localeCompare(b.sale.hour)),
    [salesData.sales, date]
  );

  // Sync confirmChecked when sales change while modal is open
  useEffect(() => {
    if (!showConfirmModal) return;
    const liveHours = new Set(confirmRows.map(s => s.sale.hour));
    setConfirmChecked(prev => {
      const next = new Set([...prev].filter(h => liveHours.has(h)));
      for (const h of liveHours) {
        if (!prev.has(h)) next.add(h);
      }
      if (next.size === prev.size && [...next].every(h => prev.has(h))) return prev;
      return next;
    });
  }, [confirmRows, showConfirmModal]);

  const openConfirm = useCallback(() => {
    const forDate = salesData.sales.filter(s => s.sale.date === date);
    if (forDate.length === 0) return false;
    setConfirmChecked(new Set(forDate.map(s => s.sale.hour)));
    setShowConfirmModal(true);
    return true;
  }, [salesData.sales, date]);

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

  const value = useMemo(() => ({
    machineId, setMachineId,
    batchId, setBatchId,
    reportDate, setReportDate,
    vatPercent, setVatPercent,
    vatRegistered, setVatRegistered,
    date,
    config: { machineId, batchId, reportDate, vatPercent, vatRegistered },

    sales: salesData.sales,
    addOrUpdate: salesData.addOrUpdate,
    remove: salesData.remove,
    fillMissing: salesData.fillMissing,
    generateEmpty24: salesData.generateEmpty24,
    setFromPayload: salesData.setFromPayload,
    getForDate: salesData.getForDate,
    resetSales: salesData.reset,
    handleFileData,

    showConfirmModal, setShowConfirmModal,
    confirmChecked, setConfirmChecked,
    confirmRows,
    openConfirm,

    showRestoreModal, restoreData, discardData,
  }), [machineId, batchId, reportDate, vatPercent, vatRegistered, date,
       salesData, showConfirmModal, confirmChecked, confirmRows, openConfirm, handleFileData,
       showRestoreModal, restoreData, discardData]);

  return <SalesContext.Provider value={value}>{children}</SalesContext.Provider>;
}

export function useSales() {
  const ctx = useContext(SalesContext);
  if (!ctx) throw new Error('useSales must be used within SalesProvider');
  return ctx;
}
