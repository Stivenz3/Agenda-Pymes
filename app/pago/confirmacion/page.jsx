"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, Clock, CreditCard } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

export default function ConfirmacionPage() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simular tiempo de procesamiento
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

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
                  <CardTitle className="text-xl">Procesando pago...</CardTitle>
                </>
              ) : (
                <>
                  <div className="mx-auto mb-4 w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                  </div>
                  <CardTitle className="text-xl text-green-600 dark:text-green-400">¡Pago confirmado!</CardTitle>
                </>
              )}
            </CardHeader>
            <CardContent className="text-center space-y-4">
              {isLoading ? (
                <>
                  <p className="text-muted-foreground">
                    Estamos verificando tu pago de <strong>$3</strong>. Esto puede tomar unos segundos.
                  </p>
                  <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
                    <CreditCard className="w-4 h-4" />
                    <span>Procesando con ePayco...</span>
                  </div>
                </>
              ) : (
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
              )}
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    </div>
  )
}