"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, Clock, CreditCard, XCircle, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-provider"
import { db } from "@/lib/db"
import { doc, getDoc } from "firebase/firestore"

export default function ConfirmacionPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [paymentStatus, setPaymentStatus] = useState(null) // 'success', 'failed', 'pending'
  const [error, setError] = useState(null)
  const { user } = useAuth()

  useEffect(() => {
    const validatePayment = async () => {
      if (!user) {
        setError("Usuario no autenticado")
        setIsLoading(false)
        return
      }

      try {
        // Esperar un poco para que el webhook procese
        await new Promise(resolve => setTimeout(resolve, 3000))
        
        // Verificar el estado del usuario en Firestore
        const userDoc = await getDoc(doc(db, "users", user.uid))
        
        if (userDoc.exists()) {
          const userData = userDoc.data()
          if (userData.paid) {
            setPaymentStatus('success')
          } else {
            setPaymentStatus('failed')
          }
        } else {
          setPaymentStatus('failed')
        }
      } catch (err) {
        console.error("Error validating payment:", err)
        setError("Error al validar el pago")
        setPaymentStatus('failed')
      } finally {
        setIsLoading(false)
      }
    }

    validatePayment()
  }, [user])

  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-20 px-4 max-w-md mx-auto flex-1 flex items-center">
          <Card className="w-full">
            <CardHeader className="text-center">
              {isLoading ? (
                <>
                  <div className="mx-auto mb-4 w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                    <Clock className="w-8 h-8 text-primary animate-pulse" />
                  </div>
                  <CardTitle className="text-xl">Validando pago...</CardTitle>
                </>
              ) : paymentStatus === 'success' ? (
                <>
                  <div className="mx-auto mb-4 w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                  </div>
                  <CardTitle className="text-xl text-green-600 dark:text-green-400">¡Pago confirmado!</CardTitle>
                </>
              ) : paymentStatus === 'failed' ? (
                <>
                  <div className="mx-auto mb-4 w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                    <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
                  </div>
                  <CardTitle className="text-xl text-red-600 dark:text-red-400">Pago no procesado</CardTitle>
                </>
              ) : error ? (
                <>
                  <div className="mx-auto mb-4 w-16 h-16 bg-yellow-100 dark:bg-yellow-900/20 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <CardTitle className="text-xl text-yellow-600 dark:text-yellow-400">Error de validación</CardTitle>
                </>
              ) : null}
            </CardHeader>
            <CardContent className="text-center space-y-4">
              {isLoading ? (
                <>
                  <p className="text-muted-foreground">
                    Estamos verificando tu pago de <strong>$3</strong>. Esto puede tomar unos segundos.
                  </p>
                  <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
                    <CreditCard className="w-4 h-4" />
                    <span>Validando con ePayco...</span>
                  </div>
                </>
              ) : paymentStatus === 'success' ? (
                <>
                  <p className="text-muted-foreground">
                    Tu pago de <strong>$3</strong> ha sido procesado exitosamente.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Ya tienes acceso completo a todas las funciones de Agenda-T.
                  </p>
                  <div className="pt-4">
                    <Button asChild className="w-full">
                      <Link href="/pago/gracias">
                        Continuar
                      </Link>
                    </Button>
                  </div>
                </>
              ) : paymentStatus === 'failed' ? (
                <>
                  <p className="text-muted-foreground">
                    No se pudo procesar tu pago de <strong>$3</strong>.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    El pago fue cancelado o no se completó correctamente.
                  </p>
                  <div className="pt-4 space-y-2">
                    <Button asChild className="w-full">
                      <Link href="/pago">
                        Intentar nuevamente
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/dashboard">
                        Volver al dashboard
                      </Link>
                    </Button>
                  </div>
                </>
              ) : error ? (
                <>
                  <p className="text-muted-foreground">
                    Hubo un error al validar tu pago.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {error}
                  </p>
                  <div className="pt-4 space-y-2">
                    <Button asChild className="w-full">
                      <Link href="/pago">
                        Intentar nuevamente
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/dashboard">
                        Volver al dashboard
                      </Link>
                    </Button>
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    </div>
  )
}