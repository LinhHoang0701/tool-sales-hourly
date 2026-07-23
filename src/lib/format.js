export function formatDateForAPI(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
}

export function fmtNum(n) {
  return parseFloat(n || 0).toFixed(2);
}

export function formatVND(val) {
  const n = parseFloat(val) || 0;
  if (n === 0) return '0 ₫';
  return n.toLocaleString('vi-VN', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' ₫';
}

export function parseVND(str) {
  const s = String(str).trim();
  if (s.includes('₫')) {
    return parseFloat(s.replace(/[₫\s]/g, '').replace(/\./g, '').replace(',', '.')) || 0;
  }
  return parseFloat(s) || 0;
}
