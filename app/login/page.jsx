"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { auth, googleProvider } from "@/lib/firebase"
import { signInWithEmailAndPassword, signInWithPopup, sendEmailVerification } from "firebase/auth"
import { db } from "@/lib/db"
import { doc, setDoc, serverTimestamp } from "firebase/firestore"
import { useDialog } from "@/components/dialog-provider"
import { useFormValidation, ValidationError, ValidationStatus } from "@/components/form-validation"
import { useState } from "react"

export default function LoginPage() {
  const { showEmailVerification, showSuccess, showConfirm, showError } = useDialog()
  const { errors, handleBlur, handleChange, hasErrors, isFieldValid, isFieldInvalid, setErrors } = useFormValidation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      const form = e.currentTarget
      const email = form.email.value
      const password = form.password.value
      
      // Validar campos antes de enviar
      const emailError = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Formato de email inválido' : null
      const passwordError = password.length < 6 ? 'La contraseña debe tener al menos 6 caracteres' : null
      
      if (emailError || passwordError) {
        setErrors({
          email: emailError,
          password: passwordError
        })
        setIsSubmitting(false)
        return
      }
      
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const user = userCredential.user
      
      // Verificar si el email está verificado
      if (!user.emailVerified) {
        showConfirm(
          `Tu cuenta no ha sido verificada. ¿Quieres que te enviemos un nuevo email de verificación?\n\nEmail: ${email}`,
          "Email no verificado",
          async () => {
            await sendEmailVerification(user)
            showEmailVerification(email)
          }
        )
        return
      }
      
      showSuccess("Sesión iniciada correctamente")
      setTimeout(() => {
        window.location.href = "/dashboard"
      }, 1500)
    } catch (error) {
      console.error("Error signing in:", error)
      if (error.code === 'auth/user-not-found') {
        showError("No existe una cuenta con este email. Verifica el email o crea una cuenta nueva.")
      } else if (error.code === 'auth/wrong-password') {
        showError("Contraseña incorrecta. Verifica tu contraseña e intenta de nuevo.")
      } else if (error.code === 'auth/invalid-email') {
        showError("El formato del email no es válido.")
      } else if (error.code === 'auth/too-many-requests') {
        showError("Demasiados intentos fallidos. Espera unos minutos e intenta de nuevo.")
      } else {
        showError("Error al iniciar sesión. Verifica tus datos e intenta de nuevo.")
      }
    } finally {
      setIsSubmitting(false)
    }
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
    showSuccess("Sesión con Google iniciada correctamente")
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
                <CardTitle className="text-2xl">Iniciar sesión</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <Input 
                      name="email" 
                      type="email" 
                      required 
                      placeholder="tu@email.com" 
                      className="mt-1" 
                      onBlur={handleBlur}
                      onChange={handleChange}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck="false"
                      defaultValue=""
                    />
                    <ValidationError error={errors.email} />
                    <ValidationStatus isValid={isFieldValid('email')} isInvalid={isFieldInvalid('email')} />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Contraseña</label>
                    <Input 
                      name="password" 
                      type="password" 
                      required 
                      placeholder="••••••••" 
                      className="mt-1" 
                      onBlur={handleBlur}
                      onChange={handleChange}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck="false"
                      defaultValue=""
                    />
                    <ValidationError error={errors.password} />
                    <ValidationStatus isValid={isFieldValid('password')} isInvalid={isFieldInvalid('password')} />
                  </div>
                  <Button type="submit" className="w-full" disabled={isSubmitting || hasErrors}>
                    {isSubmitting ? "Iniciando sesión..." : "Entrar"}
                  </Button>
                </form>
                <div className="text-center text-sm text-muted-foreground my-3">o ingresar con</div>
                <Button onClick={loginWithGoogle} variant="outline" className="w-full flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </Button>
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


