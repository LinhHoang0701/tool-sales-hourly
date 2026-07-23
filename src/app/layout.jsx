import './globals.css';

export const metadata = {
  title: 'POS SalesHourly v3.0 — Bảng điều khiển',
  description: 'Tangent 360 POS Sales Hourly Report Tool',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
