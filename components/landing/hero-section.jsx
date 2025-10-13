"use client"

import { Button } from "@/components/ui/button"
import { Calendar, Zap, Bell } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useAuth } from "@/lib/auth-provider"

export default function HeroSection() {
  const { user } = useAuth()
  
  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 py-20">
      <div className="max-w-6xl mx-auto text-center z-10">
        <div className="flex justify-center mb-8">
          <Image 
            src="/agenda-pymes-logo.png" 
            alt="agendat Logo" 
            width={80} 
            height={80}
            className="w-20 h-20"
          />
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
          <Zap className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-foreground">Sistema de reservas inteligente</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold mb-6 text-balance">
          Organiza tus citas, <span className="text-primary">olvida los olvidos</span>
        </h1>

        <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto text-pretty">
          Agenda-T es el sistema de reservas y recordatorios automáticos diseñado para pequeñas empresas que quieren
          crecer sin complicaciones.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button asChild size="lg" className="text-lg px-8 py-6">
            <Link href={user ? "/dashboard" : "/registro"}>
              <Calendar className="w-5 h-5 mr-2" />
              {user ? "Ir al Dashboard" : "Probar gratis"}
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6 bg-transparent">
            <Link href="#demo">Ver demo</Link>
          </Button>
        </div>

        <div className="mt-16 flex flex-wrap justify-center gap-8 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary" />
            <span>Recordatorios automáticos</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            <span>Calendario inteligente</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            <span>Sin instalación</span>
          </div>
        </div>
      </div>
    </section>
  )
}


