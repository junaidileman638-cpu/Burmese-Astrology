import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Astrology By Htet',
  description: 'AI Astrologer Chatbot',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
