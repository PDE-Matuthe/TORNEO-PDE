import type { Metadata } from 'next'
import { Anton, JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import './globals.css'

const anton = Anton({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
})

const spaceGrotesk = Space_Grotesk({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-sans',
})

const jetbrainsMono = JetBrains_Mono({
  weight: ['500', '700'],
  subsets: ['latin'],
  variable: '--font-mono',
})

export const metadata: Metadata = {
  title: 'Torneo PDE | Punilla Deers Esports',
  description:
    'Portal oficial del Torneo PDE de League of Legends - Punilla Deers Esports.',
  icons: {
    icon: '/images/logo-pde.jpg',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es"
      className={`${anton.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-brand-bg text-brand-cream font-sans antialiased selection:bg-brand-cream selection:text-brand-surface-alt flex flex-col">
        {children}
      </body>
    </html>
  )
}
