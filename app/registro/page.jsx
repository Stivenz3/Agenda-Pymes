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
import { useFormValidation, ValidationError, ValidationStatus } from "@/components/form-validation"
import { useState } from "react"

export default function RegisterPage() {
  const { showEmailVerification, showSuccess, showError } = useDialog()
  const { errors, handleBlur, handleChange, hasErrors, isFieldValid, isFieldInvalid, setErrors } = useFormValidation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      const form = e.currentTarget
      const name = form.name.value.trim()
      const phone = form.phone.value.trim()
      const email = form.email.value
      const password = form.password.value
      
      // Validar todos los campos antes de enviar
      const nameError = name.length < 2 ? 'El nombre debe tener al menos 2 caracteres' : null
      const emailError = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Formato de email inválido' : null
      const phoneError = phone && !/^[0-9\s\-\+\(\)]+$/.test(phone) ? 'Solo se permiten números y espacios' : null
      const passwordError = password.length < 6 ? 'La contraseña debe tener al menos 6 caracteres' : null
      
      if (nameError || emailError || phoneError || passwordError) {
        setErrors({
          name: nameError,
          email: emailError,
          phone: phoneError,
          password: passwordError
        })
        setIsSubmitting(false)
        return
      }
      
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
    } catch (error) {
      console.error("Error creating account:", error)
      if (error.code === 'auth/email-already-in-use') {
        showError("Este email ya está registrado. Intenta con otro email o inicia sesión.")
      } else if (error.code === 'auth/weak-password') {
        showError("La contraseña es muy débil. Usa al menos 6 caracteres.")
      } else if (error.code === 'auth/invalid-email') {
        showError("El formato del email no es válido.")
      } else {
        showError("Error al crear la cuenta. Intenta de nuevo.")
      }
    } finally {
      setIsSubmitting(false)
    }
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
                    <Input 
                      name="name" 
                      required 
                      placeholder="Juan Pérez" 
                      className="mt-1" 
                      onBlur={handleBlur}
                      onChange={handleChange}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck="false"
                      defaultValue=""
                    />
                    <ValidationError error={errors.name} />
                    <ValidationStatus isValid={isFieldValid('name')} isInvalid={isFieldInvalid('name')} />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Teléfono</label>
                    <Input 
                      name="phone" 
                      placeholder="300 000 0000" 
                      className="mt-1" 
                      onBlur={handleBlur}
                      onChange={handleChange}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck="false"
                      defaultValue=""
                    />
                    <ValidationError error={errors.phone} />
                    <ValidationStatus isValid={isFieldValid('phone')} isInvalid={isFieldInvalid('phone')} />
                  </div>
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
                    {isSubmitting ? "Creando cuenta..." : "Crear cuenta"}
                  </Button>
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


