"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { useAuth } from "@/lib/auth-provider"

export default function DashboardPage() {
  const { user } = useAuth()
  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-20 px-4 max-w-6xl mx-auto flex-1 pb-20">
          <h1 className="text-3xl font-bold mb-6">Panel</h1>
          <p className="text-muted-foreground mb-8">Bienvenido {user?.email}</p>
          <div className="grid md:grid-cols-2 gap-6">
            <a href="/dashboard/businesses" className="p-4 rounded-lg border bg-card hover:bg-accent transition">
              <div className="font-semibold mb-2">Negocios</div>
              <div className="text-sm text-muted-foreground">Crea y gestiona tus negocios</div>
            </a>
            <a href="/dashboard/appointments" className="p-4 rounded-lg border bg-card hover:bg-accent transition">
              <div className="font-semibold mb-2">Citas</div>
              <div className="text-sm text-muted-foreground">Agenda, consulta y administra</div>
            </a>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}


