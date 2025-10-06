"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { auth, googleProvider } from "@/lib/firebase"
import { createUserWithEmailAndPassword, signInWithPopup, sendEmailVerification } from "firebase/auth"
import { db } from "@/lib/db"
import { doc, setDoc, serverTimestamp } from "firebase/firestore"
import { useDialog } from "@/components/dialog-provider"

export default function RegisterPage() {
  const { showEmailVerification, showSuccess, showError } = useDialog()
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const name = form.name.value.trim()
    const phone = form.phone.value.trim()
    const email = form.email.value
    const password = form.password.value
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    
    // Enviar verificación de email
    await sendEmailVerification(cred.user)
    
    await setDoc(doc(db, "users", cred.user.uid), {
      role: "client",
      businesses: [],
      paid: false,
      name: name,
      phone: phone,
      email: email,
      emailVerified: false,
      createdAt: serverTimestamp(),
    })
    
    // Mostrar mensaje de verificación
    showEmailVerification(email)
    setTimeout(() => {
      window.location.href = "/login"
    }, 2000)
  }

  const registerWithGoogle = async () => {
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
    showSuccess("Cuenta creada con Google exitosamente")
    setTimeout(() => {
      window.location.href = "/dashboard"
    }, 1500)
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
                <CardTitle className="text-2xl">Crear cuenta</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Tu nombre completo</label>
                    <Input name="name" required placeholder="Juan Pérez" className="mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Teléfono</label>
                    <Input name="phone" placeholder="300 000 0000" className="mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <Input name="email" type="email" required placeholder="tu@email.com" className="mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Contraseña</label>
                    <Input name="password" type="password" required placeholder="••••••••" className="mt-1" />
                  </div>
                  <Button type="submit" className="w-full">Crear cuenta</Button>
                </form>
                <Button onClick={registerWithGoogle} variant="outline" className="w-full mt-3">Continuar con Google</Button>
                <p className="text-sm text-muted-foreground mt-4 text-center">
                  ¿Ya tienes cuenta? <Link href="/login" className="text-primary underline">Inicia sesión</Link>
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


