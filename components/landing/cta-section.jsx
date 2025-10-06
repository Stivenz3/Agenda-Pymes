import { Button } from "@/components/ui/button"
import { Calendar } from "lucide-react"
import Link from "next/link"

export default function CTASection() {
  return (
    <section className="py-20 px-4 bg-primary text-primary-foreground">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl md:text-5xl font-bold mb-6 text-balance">Comienza a organizar tus citas hoy</h2>
        <p className="text-xl mb-12 opacity-90 max-w-2xl mx-auto text-pretty">
          Únete a cientos de negocios que ya confían en AgendaPyme para gestionar sus reservas
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg" variant="secondary" className="text-lg px-8 py-6">
            <Link href="/registro">
              <Calendar className="w-5 h-5 mr-2" />
              Probar gratis 14 días
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="text-lg px-8 py-6 bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
          >
            <Link href="/contacto">Hablar con ventas</Link>
          </Button>
        </div>
        <p className="text-sm mt-8 opacity-75">No se requiere tarjeta de crédito • Cancela cuando quieras</p>
      </div>
    </section>
  )
}


