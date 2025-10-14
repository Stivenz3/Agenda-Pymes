"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { useAuth } from "@/lib/auth-provider"
import { useDialog } from "@/components/dialog-provider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import EpaycoButton from "@/components/epayco-button"
import { useEffect } from "react"

export default function PagoPage() {
  const { user } = useAuth()
  const { showAlert, showSuccess, showError } = useDialog()

  // Verificar si el usuario está autenticado
  useEffect(() => {
    if (!user) {
      showAlert("Debes iniciar sesión para acceder a la página de pago.", "Sesión requerida", "warning")
      setTimeout(() => {
        window.location.href = "/login"
      }, 2000)
    }
  }, [user, showAlert])

  const handlePay = () => {
    if (!user) {
      showAlert("Debes iniciar sesión para continuar con el pago.", "Sesión requerida", "warning")
      return
    }
    
    // El botón de ePayco se encarga del pago automáticamente
    // No necesitamos lógica adicional aquí
  }


  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-20 px-4 max-w-md mx-auto flex-1">
          <Card>
            <CardHeader>
              <CardTitle>Pago único $3</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">Desbloquea de por vida la creación de negocios y acceso total del sistemas de citas.</p>
              
              {/* Botón de pago - ePayco */}
              {user ? (
                <div className="w-full">
                  <EpaycoButton userId={user?.uid} />
                  <p className="text-xs text-muted-foreground mt-3 text-center">
                    Pago seguro procesado por ePayco. Serás redirigido a su plataforma.
                  </p>
                </div>
              ) : (
                <Button disabled className="w-full" size="lg">
                  💳 Pagar $3 con ePayco
                </Button>
              )}
              
              {!user && <p className="text-xs text-muted-foreground mt-2">Inicia sesión para continuar.</p>}
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    </div>
  )
}


