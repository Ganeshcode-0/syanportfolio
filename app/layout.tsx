import type { Metadata } from 'next';
import { Inter, Poppins } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-inter',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  title: 'SYAN EDITS — Video Editor & Motion Graphics Portfolio',
  description:
    'High-retention Head Talking reels, dynamic Motion Graphics, luxury Real Estate tours, and sleek SaaS Animations.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${poppins.variable}`}>
      <body className="antialiased selection:bg-[#7c3aed] selection:text-white">
        {children}
      </body>
    </html>
  );
}
