"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { auth } from "@/lib/firebase"
import { sendPasswordResetEmail } from "firebase/auth"

export default function ForgotPasswordPage() {
  const handleSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const email = form.email.value
    await sendPasswordResetEmail(auth, email)
    alert(`✅ Enlace de recuperación enviado a ${email}\n\nRevisa tu bandeja de entrada y haz clic en el enlace para restablecer tu contraseña.\n\nSi no ves el email, revisa tu carpeta de spam.`)
  }

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.08)" hoverFillColor="rgba(112,74,240,0.04)" />
      </div>

      <div className="relative z-10">
        <Navbar />
        <main className="pt-24 px-4 pb-20">
          <div className="max-w-md mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">Recuperar contraseña</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <Input name="email" type="email" required placeholder="tu@email.com" className="mt-1" />
                  </div>
                  <Button type="submit" className="w-full">Enviar enlace</Button>
                </form>
                <p className="text-sm text-muted-foreground mt-4 text-center">
                  <Link href="/login" className="text-primary underline">Volver a iniciar sesión</Link>
                </p>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}


