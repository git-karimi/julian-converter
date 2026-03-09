import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Roman Date Converter',
  description:
    'Convert Roman and Latin calendar expressions such as Idus Martiae or a.d. VIII Kal. Aprilis into Julian and Gregorian dates.',
  metadataBase: new URL('https://example.com'),
  openGraph: {
    title: 'Roman Date Converter',
    description:
      'Convert Roman and Latin calendar expressions into modern readable dates.',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Roman Date Converter',
    description:
      'Convert Roman and Latin calendar expressions into Julian and Gregorian dates.'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
