"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { useAuth } from "@/lib/auth-provider"
import { db } from "@/lib/db"
import { doc, getDoc } from "firebase/firestore"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Lock, Crown } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const { user } = useAuth()
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)

  // Cargar datos del usuario
  useEffect(() => {
    const loadUserData = async () => {
      if (!user) {
        setUserData(null)
        setLoading(false)
        return
      }
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid))
        if (userDoc.exists()) {
          setUserData(userDoc.data())
        } else {
          setUserData({ paid: false })
        }
      } catch (error) {
        console.error("Error loading user data:", error)
        setUserData({ paid: false })
      } finally {
        setLoading(false)
      }
    }
    loadUserData()
  }, [user])

  const isPremium = userData?.paid

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="pt-20 px-4 max-w-6xl mx-auto flex-1 pb-20">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-4">Cargando...</p>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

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
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Funcionalidades básicas - siempre visibles */}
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
            
            {/* Funcionalidades premium */}
            {isPremium ? (
              <>
                <a href="/dashboard/calendar" className="p-4 rounded-lg border bg-card hover:bg-accent transition">
                  <div className="font-semibold mb-2 flex items-center gap-2">
                    📊 Calendario Avanzado
                    <Crown className="w-4 h-4 text-yellow-500" />
                  </div>
                  <div className="text-sm text-muted-foreground">Vista de calendario completa</div>
                </a>
                <a href="/dashboard/analytics" className="p-4 rounded-lg border bg-card hover:bg-accent transition">
                  <div className="font-semibold mb-2 flex items-center gap-2">
                    📈 Métricas y Reportes
                    <Crown className="w-4 h-4 text-yellow-500" />
                  </div>
                  <div className="text-sm text-muted-foreground">Analiza el rendimiento</div>
                </a>
              </>
            ) : (
              <>
                {/* Calendario Avanzado - Blur */}
                <div className="relative p-4 rounded-lg border bg-card">
                  <div className="blur-sm">
                    <div className="font-semibold mb-2 flex items-center gap-2">
                      📊 Calendario Avanzado
                      <Crown className="w-4 h-4 text-yellow-500" />
                    </div>
                    <div className="text-sm text-muted-foreground">Vista de calendario completa</div>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-lg">
                    <div className="text-center">
                      <Lock className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm font-medium mb-2">Funcionalidad Premium</p>
                      <Button size="sm" asChild>
                        <Link href="/pago">Desbloquear por $3</Link>
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Métricas y Reportes - Blur */}
                <div className="relative p-4 rounded-lg border bg-card">
                  <div className="blur-sm">
                    <div className="font-semibold mb-2 flex items-center gap-2">
                      📈 Métricas y Reportes
                      <Crown className="w-4 h-4 text-yellow-500" />
                    </div>
                    <div className="text-sm text-muted-foreground">Analiza el rendimiento</div>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-lg">
                    <div className="text-center">
                      <Lock className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm font-medium mb-2">Funcionalidad Premium</p>
                      <Button size="sm" asChild>
                        <Link href="/pago">Desbloquear por $3</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Banner de upgrade para usuarios no premium */}
          {!isPremium && (
            <Card className="mt-8 border-primary/20 bg-primary/5">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Crown className="w-8 h-8 text-primary" />
                    <div>
                      <h3 className="font-semibold text-lg">Desbloquea todas las funcionalidades</h3>
                      <p className="text-sm text-muted-foreground">
                        Accede a métricas avanzadas, calendario inteligente y más por solo $3 USD
                      </p>
                    </div>
                  </div>
                  <Button asChild>
                    <Link href="/pago">Actualizar a Premium</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </main>
        <Footer />
      </div>
    </div>
  )
}


