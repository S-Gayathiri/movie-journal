import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PT Kadhaigal',
  description: 'Every moment tells our story.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'PT Kadhaigal',
  },
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-[#141414] text-[#F5F2EB]">{children}</body>
    </html>
  )
}