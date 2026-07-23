export function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  const delimiter = lines[0].includes('\t') ? '\t' : lines[0].includes(';') ? ';' : ',';

  function splitRow(line) {
    const cols = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        cols.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cols.push(cur.trim());
    return cols;
  }

  const headers = splitRow(lines.shift());
  const rows = lines.filter(l => l.trim()).map(line => {
    const cols = splitRow(line);
    const obj = {};
    headers.forEach((h, i) => {
      const v = cols[i] || '';
      obj[h] = v !== '' && !isNaN(v) ? Number(v) : v;
    });
    return obj;
  });
  return { headers, rows };
}
