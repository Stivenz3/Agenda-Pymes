import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/lib/auth-provider"
import { DialogProvider } from "@/components/dialog-provider"

export const metadata = {
  title: "Agenda-T - Sistema de Reservas para PYMEs",
  description:
    "Organiza tus citas, olvida los olvidos. Sistema de reservas y recordatorios automáticos para pequeñas empresas.",
  generator: "Agenda-T",
  icons: {
    icon: "/agenda-pymes-logo.png",
    shortcut: "/agenda-pymes-logo.png",
    apple: "/agenda-pymes-logo.png",
  },
  openGraph: {
    title: "Agenda-T - Sistema de Reservas para PYMEs",
    description: "Organiza tus citas, olvida los olvidos. Sistema de reservas y recordatorios automáticos para pequeñas empresas.",
    images: ["/agenda-pymes-logo.png"],
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased min-h-screen flex flex-col`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AuthProvider>
            <DialogProvider>
              <Suspense fallback={null}>{children}</Suspense>
            </DialogProvider>
          </AuthProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}


