"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { useAuth } from "@/lib/auth-provider"
import { db } from "@/lib/db"
import { collection, query, where, getDocs, limit } from "firebase/firestore"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Crown, Calendar, Building2 } from "lucide-react"

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth()
  const [hasBusinesses, setHasBusinesses] = useState(null)

  useEffect(() => {
    if (!user) return
    const q = query(
      collection(db, "businesses"),
      where("ownerUid", "==", user.uid),
      limit(1)
    )
    getDocs(q).then((snap) => setHasBusinesses(!snap.empty))
  }, [user])

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="pt-20 px-4 max-w-6xl mx-auto flex-1 pb-20 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </main>
        <Footer />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="pt-20 px-4 max-w-6xl mx-auto flex-1 pb-20 flex items-center justify-center">
          <p className="text-muted-foreground mb-4">Necesitas iniciar sesión para acceder al panel.</p>
          <a href="/login" className="text-primary font-medium underline">Iniciar sesión</a>
        </main>
        <Footer />
      </div>
    )
  }

  const showWelcome = hasBusinesses === false

  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-20 px-4 max-w-6xl mx-auto flex-1 pb-20">
          <h1 className="text-3xl font-bold mb-2">Panel</h1>
          <p className="text-muted-foreground mb-8">Bienvenido, {user?.email}</p>

          {showWelcome && (
            <>
              <p className="text-muted-foreground mb-6">Elige qué quieres hacer:</p>
              <div className="grid md:grid-cols-2 gap-6 mb-10 max-w-2xl">
                <Link
                  href="/reservar"
                  className="p-6 rounded-xl border-2 border-primary/20 bg-card hover:bg-accent hover:border-primary/40 transition flex flex-col gap-2"
                >
                  <Calendar className="w-10 h-10 text-primary" />
                  <span className="font-semibold text-lg">Reservar una cita</span>
                  <span className="text-sm text-muted-foreground">Como cliente, con el PIN de un negocio</span>
                </Link>
                <Link
                  href="/dashboard/businesses"
                  className="p-6 rounded-xl border-2 border-primary/20 bg-card hover:bg-accent hover:border-primary/40 transition flex flex-col gap-2"
                >
                  <Building2 className="w-10 h-10 text-primary" />
                  <span className="font-semibold text-lg">Crear mi negocio</span>
                  <span className="text-sm text-muted-foreground">Registra tu negocio y recibe reservas</span>
                </Link>
              </div>
              <p className="text-sm text-muted-foreground mb-6">O accede al panel completo:</p>
            </>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <a href="/dashboard/businesses" className="p-4 rounded-lg border bg-card hover:bg-accent transition">
              <div className="font-semibold mb-2 flex items-center gap-2">
                🏢 Negocios
                <Crown className="w-4 h-4 text-yellow-500" />
              </div>
              <div className="text-sm text-muted-foreground">Crea y gestiona tus negocios</div>
            </a>
            <a href="/dashboard/appointments" className="p-4 rounded-lg border bg-card hover:bg-accent transition">
              <div className="font-semibold mb-2 flex items-center gap-2">
                📅 Citas
                <Crown className="w-4 h-4 text-yellow-500" />
              </div>
              <div className="text-sm text-muted-foreground">Agenda, consulta y administra</div>
            </a>
            <a href="/dashboard/calendar" className="p-4 rounded-lg border bg-card hover:bg-accent transition">
              <div className="font-semibold mb-2 flex items-center gap-2">
                📊 Calendario
                <Crown className="w-4 h-4 text-yellow-500" />
              </div>
              <div className="text-sm text-muted-foreground">Vista de calendario completa</div>
            </a>
            <a href="/dashboard/analytics" className="p-4 rounded-lg border bg-card hover:bg-accent transition">
              <div className="font-semibold mb-2 flex items-center gap-2">
                📈 Métricas
                <Crown className="w-4 h-4 text-yellow-500" />
              </div>
              <div className="text-sm text-muted-foreground">Analiza el rendimiento</div>
            </a>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}


