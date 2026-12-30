import { Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import './theme.css'

const font = Plus_Jakarta_Sans({ subsets: ['latin'] })

export const metadata = { title: 'Fulcrum EOF' }

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={font.className} suppressHydrationWarning>{children}</body>
    </html>
  )
}
