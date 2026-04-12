import './globals.css'
import { Providers } from './providers'

export const metadata = {
  title: 'CrackMyIELTS - IELTS Writing MVP',
  description: 'An IELTS writing practice MVP with AI-generated feedback, demo access, and a focused authenticated dashboard.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background min-h-screen">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
