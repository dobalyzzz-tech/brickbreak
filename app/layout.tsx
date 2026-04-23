export const metadata = { title: 'INU 벽돌깨기' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body style={{ margin: 0, fontFamily: 'sans-serif', background: '#f5f7fa' }}>{children}</body>
    </html>
  );
}
