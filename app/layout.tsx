import './globals.css'
import { Inter } from 'next/font/google'
import { Providers } from './providers'
import { Toaster } from 'react-hot-toast'
import AffiliateTracker from '@/components/AffiliateTracker'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Internet Business School - Master the Internet. Build Your Empire.',
  description: 'The leading platform for digital business mastery in Nigeria and beyond. Learn from Kenny Nwokoye and transform your entrepreneurial journey.',
  keywords: 'online business, digital marketing, affiliate marketing, Nigeria, Kenny Nwokoye, internet marketing',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Montserrat:wght@600&display=swap" 
          rel="stylesheet" 
        />
      </head>
      <body className={`${inter.className} bg-accent-300 min-h-screen`}>
        <Providers>
          <AffiliateTracker />
          {children}
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#182228',
                color: '#E8E9ED',
                borderRadius: '8px',
              },
              success: {
                style: {
                  background: '#AA7B58',
                  color: 'white',
                },
              },
              error: {
                style: {
                  background: '#ef4444',
                  color: 'white',
                },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  )
}