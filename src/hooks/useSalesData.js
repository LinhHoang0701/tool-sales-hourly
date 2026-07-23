'use client';
import { useState, useCallback } from 'react';
import { fmtNum, formatDateForAPI, parseVND } from '@/lib/format';
import { HOURS, EMPTY_SALE } from '@/lib/constants';

export function useSalesData() {
  const [sales, setSales] = useState([]);

  const addOrUpdate = useCallback((entry) => {
    setSales(prev => {
      const idx = prev.findIndex(
        s => s.sale.date === entry.sale.date && s.sale.hour === entry.sale.hour
      );
      const next = [...prev];
      if (idx !== -1) next[idx] = entry;
      else next.push(entry);
      next.sort((a, b) => a.sale.hour.localeCompare(b.sale.hour));
      return next;
    });
  }, []);

  const remove = useCallback((date, hour) => {
    setSales(prev => prev.filter(s => !(s.sale.date === date && s.sale.hour === hour)));
  }, []);

  const fillMissing = useCallback((config) => {
    const { date, machineid, batchid, vatregistered } = config;
    setSales(prev => {
      const existing = new Set(prev.filter(s => s.sale.date === date).map(s => s.sale.hour));
      const toAdd = HOURS.filter(h => !existing.has(h)).map(hour => ({
        sale: { machineid, batchid, date, hour, ...EMPTY_SALE, vatregistered }
      }));
      return [...prev, ...toAdd].sort((a, b) => a.sale.hour.localeCompare(b.sale.hour));
    });
  }, []);

  const generateEmpty24 = useCallback((config) => {
    const { date, machineid, batchid, vatregistered } = config;
    const newSales = HOURS.map(hour => ({
      sale: { machineid, batchid, date, hour, ...EMPTY_SALE, vatregistered }
    }));
    setSales(newSales);
  }, []);

  const setFromPayload = useCallback((salesArray) => {
    setSales(salesArray.sort((a, b) => a.sale.hour.localeCompare(b.sale.hour)));
  }, []);

  const getPayload = useCallback(() => ({ sales }), [sales]);

  const getForDate = useCallback((date) => {
    return sales.filter(s => s.sale.date === date);
  }, [sales]);

  const reset = useCallback(() => setSales([]), []);

  return {
    sales,
    addOrUpdate,
    remove,
    fillMissing,
    generateEmpty24,
    setFromPayload,
    getPayload,
    getForDate,
    reset,
  };
}
