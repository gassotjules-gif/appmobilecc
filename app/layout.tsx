import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Custom Caffé — GTA RP',
  description: 'Coffee Shop Premium — Los Santos',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <div className="scanline" />
        {children}
      </body>
    </html>
  )
}
