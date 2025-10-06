"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { useAuth } from "@/lib/auth-provider"
import { db } from "@/lib/db"
import { doc, setDoc, serverTimestamp } from "firebase/firestore"
import { useDialog } from "@/components/dialog-provider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function PagoPage() {
  const { user } = useAuth()
  const { showAlert, showSuccess, showError } = useDialog()
  const isDevelopment = process.env.NODE_ENV === 'development'
  const isProduction = process.env.NODE_ENV === 'production'

  const handlePay = async () => {
    // TODO: Implementar ePayco real
    showAlert("ePayco en desarrollo. Usa el botón de testing por ahora.", "Pago en desarrollo", "warning")
    
    // Código futuro para ePayco:
    // const url = `/api/epayco/checkout`
    // const res = await fetch(url, { method: "POST" })
    // const { redirect } = await res.json()
    // window.location.href = redirect
  }

  const handleMock = async () => {
    if (!user) return
    try {
      // Crear o actualizar el documento de usuario
      await setDoc(doc(db, "users", user.uid), {
        role: "client",
        businesses: [],
        paid: true,
        createdAt: serverTimestamp(),
    }, { merge: true })
    showSuccess("Pago simulado aplicado. Redirigiendo a negocios...")
    setTimeout(() => {
      window.location.href = "/dashboard/businesses"
    }, 1500)
  } catch (error) {
    console.error("Error simulating payment:", error)
    showError("Error al simular el pago. Intenta de nuevo.")
  }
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
              <CardTitle>Pago único $2</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">Desbloquea la creación de negocios y acceso total.</p>
              
              {/* Botón de pago real - ePayco */}
              <Button onClick={handlePay} disabled={!user} className="w-full">
                💳 Pagar con ePayco - $2
              </Button>
              
              {/* Botón de testing - visible en desarrollo y producción */}
              <div className="my-4 text-center">
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                  {isDevelopment ? 'DESARROLLO' : 'TESTING'}
                </span>
              </div>
              
              <Button onClick={handleMock} disabled={!user} variant="outline" className="w-full text-orange-600 border-orange-200 hover:bg-orange-50">
                🧪 Simular pago (testing)
              </Button>
              
              <p className="text-xs text-muted-foreground mt-3 text-center">
                {isDevelopment 
                  ? 'Este botón solo aparece en desarrollo' 
                  : 'Botón temporal hasta implementar ePayco completamente'
                }
              </p>
              
              {!user && <p className="text-xs text-muted-foreground mt-2">Inicia sesión para continuar.</p>}
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    </div>
  )
}


