import './globals.css'
import { Inter } from 'next/font/google'
import { ForecastProvider } from '@/lib/context-simple'
import { Toaster } from 'sonner'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Forecast Clone - Team Scheduling & Resource Planning',
  description: 'A clone of Harvest Forecast for team scheduling and resource planning',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ForecastProvider>
          <div className="min-h-screen bg-gray-50">
            {children}
          </div>
          <Toaster 
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'white',
                border: '1px solid #e5e7eb',
              },
            }}
          />
        </ForecastProvider>
      </body>
    </html>
  )
}