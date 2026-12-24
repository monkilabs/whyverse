import '../fonts';
import '../globals.css';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { icons, viewport } from '@story/site';

export { viewport };
export const metadata: Metadata = { title: 'Quantum world · Kvantový svět · Whyverse', icons };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
