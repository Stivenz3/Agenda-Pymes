import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"
import Link from "next/link"

const plan = {
  name: "Acceso total",
  price: "$3",
  description: "Pago único, acceso completo a todas las funciones",
  features: [
    "Reservas ilimitadas",
    "Recordatorios automáticos (WhatsApp/SMS) (BETA)",
    "Gestión de citas",
    "Creacion ilimitada de negocios",
    "Calendario avanzado con citas",
    "Métricas y reportes",
    "Sistema completo en tiempo real",
  ],
}

export default function PricingPage() {
  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.5} squareSize={40} borderColor="rgba(112,74,240,0.1)" hoverFillColor="rgba(112,74,240,0.05)" />
      </div>

      <div className="relative z-10">
        <Navbar />
        <main className="pt-20 px-4 pb-20">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-center mb-6 text-balance">Compra única, acceso completo</h1>
            <p className="text-lg text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
              Paga solo $3 y disfruta de todas las funciones de Agenda-T sin límites de por vida.
            </p>

            <Card className="border-primary shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-5xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground text-sm ml-2">pago único</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full">
                  <Link href="/pago">Comprar por $3</Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}


