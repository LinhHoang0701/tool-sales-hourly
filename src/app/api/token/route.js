export async function POST() {
  const base = process.env.POS_API_BASE;
  const username = process.env.POS_USERNAME;
  const password = process.env.POS_PASSWORD;

  if (!base || !username || !password) {
    return Response.json(
      { error: 'Server misconfigured: missing POS_API_BASE, POS_USERNAME, or POS_PASSWORD' },
      { status: 500 }
    );
  }

  try {
    const res = await fetch(`${base}/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=password&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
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
