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
  cta: "Comprar por $3",
  href: "/pago",
}

export default function PricingSection() {
  return (
    <section className="py-20 px-4">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold text-center mb-6 text-balance">Un solo plan, sin líos</h2>
        <p className="text-xl text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
          Paga una vez y obtén acceso completo a Agenda-T
        </p>

        <div className="grid md:grid-cols-1 gap-8">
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
                <Link href={plan.href}>{plan.cta}</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </section>
  )
}


