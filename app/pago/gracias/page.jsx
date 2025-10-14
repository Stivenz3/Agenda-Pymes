"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, ArrowRight, Star, Users, Calendar, BarChart3 } from "lucide-react"
import Link from "next/link"

export default function GraciasPage() {
  const features = [
    {
      icon: <Users className="w-6 h-6" />,
      title: "Creación ilimitada de negocios",
      description: "Crea y gestiona todos los negocios que necesites"
    },
    {
      icon: <Calendar className="w-6 h-6" />,
      title: "Gestión completa de reservas",
      description: "Administra todas las citas y reservas de tus clientes"
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Métricas, reportes y calendario avanzado",
      description: "Analiza el rendimiento y visualiza tu agenda completa"
    }
  ]

  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-20 px-4 max-w-2xl mx-auto flex-1 flex items-center">
          <div className="w-full space-y-6">
            {/* Mensaje principal */}
            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto mb-4 w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
                </div>
                <CardTitle className="text-2xl text-green-600 dark:text-green-400">
                  ¡Gracias por tu compra!
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-lg text-muted-foreground">
                  Tu pago de <strong className="text-foreground">$3</strong> ha sido procesado exitosamente.
                </p>
                <p className="text-muted-foreground">
                  Ya tienes acceso completo a todas las funciones premium de Agenda-T.
                </p>
                <div className="flex items-center justify-center space-x-1 text-yellow-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-current" />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Funciones desbloqueadas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-center">Funciones desbloqueadas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {features.map((feature, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 rounded-lg bg-muted/50">
                      <div className="text-primary mt-1">
                        {feature.icon}
                      </div>
                      <div>
                        <h3 className="font-medium">{feature.title}</h3>
                        <p className="text-sm text-muted-foreground">{feature.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Botones de acción */}
            <div className="space-y-3">
              <Button asChild className="w-full" size="lg">
                <Link href="/dashboard/businesses">
                  Crear mi primer negocio
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/dashboard">
                  Ir al dashboard
                </Link>
              </Button>
            </div>

            {/* Información adicional */}
            <Card className="bg-muted/30">
              <CardContent className="pt-6">
                <div className="text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    ¿Necesitas ayuda para empezar?
                  </p>
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/contacto">
                      Contactar soporte
                    </Link>
                  </Button>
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
