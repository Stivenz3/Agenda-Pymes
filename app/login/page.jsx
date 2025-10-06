"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { auth, googleProvider } from "@/lib/firebase"
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth"
import { db } from "@/lib/db"
import { doc, setDoc, serverTimestamp } from "firebase/firestore"

export default function LoginPage() {
  const handleSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const email = form.email.value
    const password = form.password.value
    await signInWithEmailAndPassword(auth, email, password)
    alert("Sesión iniciada")
    window.location.href = "/dashboard"
  }

  const loginWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider)
    // Crear documento de usuario si no existe
    await setDoc(doc(db, "users", result.user.uid), {
      role: "client",
      businesses: [],
      paid: false,
      name: result.user.displayName || "",
      phone: "",
      email: result.user.email,
      createdAt: serverTimestamp(),
    }, { merge: true })
    alert("Sesión con Google iniciada")
    window.location.href = "/dashboard"
  }

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.08)" hoverFillColor="rgba(112,74,240,0.04)" />
      </div>

      <div className="relative z-10">
        <Navbar />
        <main className="pt-24 px-4">
          <div className="max-w-md mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">Iniciar sesión</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <Input name="email" type="email" required placeholder="tu@email.com" className="mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Contraseña</label>
                    <Input name="password" type="password" required placeholder="••••••••" className="mt-1" />
                  </div>
                  <Button type="submit" className="w-full">Entrar</Button>
                </form>
                <Button onClick={loginWithGoogle} variant="outline" className="w-full mt-3">Entrar con Google</Button>
                <div className="text-sm text-muted-foreground mt-4 flex justify-between">
                  <Link href="/registro" className="text-primary underline">Crear cuenta</Link>
                  <Link href="/forgot-password" className="text-primary underline">¿Olvidaste tu contraseña?</Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}


