import './globals.css'
import { Roboto } from 'next/font/google'
import { Providers } from './providers'

const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
})

export const metadata = {
  title: 'CrackMyIELTS - Master the IELTS with Confidence',
  description: 'Advanced IELTS preparation platform with AI-powered feedback, interactive practice sessions, and personalized study plans.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${roboto.className} bg-background min-h-screen`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
