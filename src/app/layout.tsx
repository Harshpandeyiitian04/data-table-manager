import type { Metadata } from 'next'
import Providers from './providers'
import TopBar from '@/components/topbar'

export const metadata: Metadata = {
  title: 'Data Table Manager',
  description: 'Next.js + Redux + MUI'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <TopBar />
          <main style={{ padding: 24 }}>{children}</main>
        </Providers>
      </body>
    </html>
  )
}
