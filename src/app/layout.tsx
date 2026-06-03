import type { Metadata } from 'next'
import { Toaster } from 'sonner'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'JobTrackr — AI-Powered Job Application Tracker',
    template: '%s | JobTrackr',
  },
  description: 'Track every job application, get AI-powered resume fit scoring, interview prep, and stay on top of follow-ups — all in one beautiful dashboard.',
  keywords: ['job tracker', 'job application', 'AI resume', 'interview prep', 'career'],
  authors: [{ name: 'Shahebaaz Sajid Kazi' }],
  openGraph: {
    title: 'JobTrackr — AI-Powered Job Application Tracker',
    description: 'Your AI-powered career co-pilot.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1C2128',
              border: '1px solid rgba(240,246,252,0.1)',
              color: '#E6EDF3',
            },
          }}
          richColors
        />
      </body>
    </html>
  )
}
