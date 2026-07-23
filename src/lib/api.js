export async function fetchToken() {
  const res = await fetch('/api/token', { method: 'POST' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Token request failed: ${res.status}`);
  }
  const data = await res.json();
  if (!data.access_token) {
    throw new Error('Không nhận được token từ API.');
  }
  return data;
}

export async function submitSalesHourly(payload, token) {
  const res = await fetch('/api/sales-hourly', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ payload, token }),
  });
  const data = await res.json();
  return { data, status: res.status, ok: res.ok };
}
