export async function POST(request) {
  const base = process.env.POS_API_BASE;

  if (!base) {
    return Response.json(
      { error: 'Server misconfigured: missing POS_API_BASE' },
      { status: 500 }
    );
  }

  try {
    const { payload, token } = await request.json();

    if (!token) {
      return Response.json({ error: 'Missing token' }, { status: 401 });
    }
    if (!payload) {
      return Response.json({ error: 'Missing payload' }, { status: 400 });
    }

    const res = await fetch(`${base}/SalesHourly`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    return Response.json(data, { status: res.status });
  } catch (err) {
    return Response.json(
      { error: `Failed to reach POS API: ${err.message}` },
      { status: 502 }
    );
  }
}
