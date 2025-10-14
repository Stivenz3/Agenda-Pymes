"use client"

import { Button } from "@/components/ui/button"
import { Calendar } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/lib/auth-provider"

export default function CTASection() {
  const { user } = useAuth()
  
  return (
    <section className="py-20 px-4 bg-primary text-primary-foreground">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl md:text-5xl font-bold mb-6 text-balance">Comienza a organizar tus citas hoy</h2>
        <p className="text-xl mb-12 opacity-90 max-w-2xl mx-auto text-pretty">
          Únete a cientos de negocios que ya confían en Agenda-T para gestionar sus reservas
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg" variant="secondary" className="text-lg px-8 py-6">
            <Link href={user ? "/dashboard" : "/registro"}>
              <Calendar className="w-5 h-5 mr-2" />
              {user ? "Ir al Dashboard" : "Probar gratis 14 días"}
            </Link>
          </Button>
        </div>
        <p className="text-sm mt-8 opacity-75"> Paga una sola vez y disfruta de todas las funciones de Agenda-T de por vida</p>
      </div>
    </section>
  )
}


