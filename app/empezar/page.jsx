"use client"

import { useAuth } from "@/lib/auth-provider"
import { db } from "@/lib/db"
import { collection, query, where, getDocs, limit } from "firebase/firestore"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { Calendar, Building2, LayoutDashboard } from "lucide-react"

export default function EmpezarPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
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

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login")
    }
  }, [authLoading, user, router])

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="pt-20 px-4 flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </main>
        <Footer />
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-20 px-4 max-w-2xl mx-auto flex-1 pb-20">
          <h1 className="text-3xl font-bold mb-2 text-center">¿Qué quieres hacer?</h1>
          <p className="text-muted-foreground text-center mb-8">
            Puedes hacer ambas cosas cuando quieras. Elige por dónde empezar.
          </p>

          <div className="grid gap-5 mb-8">
            <Link
              href="/reservar"
              className="flex items-center gap-4 p-5 rounded-xl border-2 border-primary/20 bg-card hover:bg-accent hover:border-primary/40 transition"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <div className="min-w-0">
                <span className="font-semibold text-lg block">Reservar una cita</span>
                <span className="text-sm text-muted-foreground">
                  Como cliente. ¿Tienes el PIN de un negocio? Agenda tu cita aquí.
                </span>
              </div>
            </Link>

            <Link
              href={hasBusinesses ? "/dashboard" : "/dashboard/businesses"}
              className="flex items-center gap-4 p-5 rounded-xl border-2 border-primary/20 bg-card hover:bg-accent hover:border-primary/40 transition"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
              <div className="min-w-0">
                <span className="font-semibold text-lg block">
                  {hasBusinesses ? "Gestionar mi negocio" : "Crear mi negocio"}
                </span>
                <span className="text-sm text-muted-foreground">
                  {hasBusinesses
                    ? "Administra tus negocios, citas, calendario y métricas."
                    : "Registra tu negocio y recibe reservas de tus clientes."}
                </span>
              </div>
            </Link>
          </div>

          <p className="text-center text-sm text-muted-foreground mb-2">
            En cualquier momento puedes cambiar entre reservar (como cliente) y gestionar tu negocio desde el menú.
          </p>
          <div className="text-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <LayoutDashboard className="w-4 h-4" />
              Ver panel completo
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}
