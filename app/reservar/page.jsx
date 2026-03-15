"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/lib/auth-provider"
import { db } from "@/lib/db"
import { collection, query, where, getDocs, limit, onSnapshot } from "firebase/firestore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import Squares from "@/components/squares"
import ErrorBoundary from "@/components/error-boundary"

export default function ReservarPage() {
  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [businessCode, setBusinessCode] = useState("")
  const [business, setBusiness] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [step, setStep] = useState("search") // "search" | "booking"
  const [hasBusinesses, setHasBusinesses] = useState(false)
  const [savedBusinesses, setSavedBusinesses] = useState([])

  useEffect(() => {
    if (!user) return
    const q = query(collection(db, "businesses"), where("ownerUid", "==", user.uid), limit(1))
    getDocs(q).then((snap) => setHasBusinesses(!snap.empty))
  }, [user])

  useEffect(() => {
    if (!user) {
      setSavedBusinesses([])
      return
    }
    const ref = collection(db, "users", user.uid, "savedBusinesses")
    const unsub = onSnapshot(ref, (snap) => {
      setSavedBusinesses(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return () => unsub()
  }, [user])

  // Cargar PIN desde URL si existe
  useEffect(() => {
    const pinFromUrl = searchParams.get('pin')
    if (pinFromUrl && pinFromUrl.length === 4) {
      setBusinessCode(pinFromUrl)
      // Auto-buscar el negocio si hay PIN en la URL
      handleAutoSearch(pinFromUrl)
    }
  }, [searchParams])

  const handleAutoSearch = async (pin) => {
    setLoading(true)
    setError("")

    try {
      const q = query(
        collection(db, "businesses"),
        where("code", "==", pin),
        limit(1)
      )
      const snap = await getDocs(q)
      
      if (snap.empty) {
        setError("❌ Negocio no encontrado. Verifica el PIN.")
        setBusiness(null)
      } else {
        const businessData = snap.docs[0]
        const businessInfo = { id: businessData.id, ...businessData.data() }
        
        // Verificar que el negocio tenga los datos mínimos necesarios
        if (!businessInfo.name || !businessInfo.code) {
          setError("❌ El negocio no tiene la información completa. Contacta al administrador.")
          setBusiness(null)
          return
        }
        
        setBusiness(businessInfo)
        setStep("booking")
        setError("")
      }
    } catch (error) {
      console.error("Error searching business:", error)
      setError("Error al buscar el negocio. Intenta de nuevo.")
    } finally {
      setLoading(false)
    }
  }

  const handleSearchBusiness = async (e) => {
    e.preventDefault()
    if (!businessCode.trim()) {
      setError("Ingresa el PIN del negocio")
      return
    }
    if (businessCode.length !== 4) {
      setError("El PIN debe tener exactamente 4 dígitos")
      return
    }

    await handleAutoSearch(businessCode.trim())
  }

  const handleBackToSearch = () => {
    setStep("search")
    setBusiness(null)
    setBusinessCode("")
    setError("")
  }

  if (step === "booking" && business) {
    // Redirigir a la página de reserva del negocio específico con PIN
    try {
      router.push(`/b/${business.code}`)
    } catch (error) {
      console.error("Error redirecting to business page:", error)
      setError("❌ Error al cargar la página del negocio. Intenta de nuevo.")
      setStep("search")
    }
    return null
  }

  return (
    <ErrorBoundary>
      <div className="relative min-h-screen flex flex-col">
        <div className="fixed inset-0 z-0">
          <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
        </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-20 px-4 max-w-md mx-auto flex-1 pb-20">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2">Reservar Cita</h1>
              <p className="text-muted-foreground">Ingresa el PIN de 4 dígitos que te dio tu negocio</p>
              <p className="text-sm text-muted-foreground mt-2">
                <strong>Tip:</strong> También puedes usar el link directo que te compartió el negocio
              </p>
            </div>

          {user && savedBusinesses.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Tus negocios guardados</CardTitle>
                <p className="text-sm text-muted-foreground font-normal">
                  Elige un negocio para reservar sin escribir el PIN
                </p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {savedBusinesses.map((b) => (
                    <li key={b.id}>
                      <Button variant="outline" className="w-full justify-start h-auto py-3" asChild>
                        <Link href={`/b/${b.code}`}>
                          <span className="font-medium">{b.businessName}</span>
                          {b.address && (
                            <span className="text-muted-foreground font-normal text-sm ml-2 truncate"> · {b.address}</span>
                          )}
                        </Link>
                      </Button>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground mt-3">
                  <Link href="/mis-negocios" className="underline hover:text-primary">Ver todos y gestionar</Link>
                </p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Buscar por PIN</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearchBusiness} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">PIN del Negocio</label>
                  <Input
                    value={businessCode}
                    onChange={(e) => {
                      // Solo permitir números
                      const value = e.target.value.replace(/[^0-9]/g, '')
                      setBusinessCode(value)
                    }}
                    placeholder="Ej: 1234"
                    className="mt-1"
                    maxLength={4}
                    pattern="[0-9]{4}"
                    disabled={!user}
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Ingresa el PIN de 4 dígitos que te dio tu negocio
                  </p>
                </div>

                {error && (
                  <div className="text-sm text-destructive bg-destructive/10 p-3 rounded">
                    {error}
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={loading || !user}
                >
                  {!user ? "Inicia sesión para buscar" : loading ? "Buscando..." : "Buscar Negocio"}
                </Button>
              </form>

              {!user && (
                <div className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                  <div className="flex items-start gap-3">
                    
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground mb-1">Acceso requerido</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        Necesitas una cuenta para hacer reservas. Es gratis y solo toma 30 segundos.
                      </p>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => window.location.href = "/registro"}>
                          Crear cuenta gratis
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => window.location.href = "/login"}>
                          Ya tengo cuenta
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {!user && (
            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                ¿Eres dueño de un negocio?{" "}
                <Link href="/registro" className="text-primary underline">
                  Regístrate y crea tu negocio gratis
                </Link>
              </p>
            </div>
          )}
          {user && !hasBusinesses && (
            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                ¿Tienes un negocio y quieres recibir reservas?{" "}
                <Link href="/dashboard" className="text-primary underline">
                  Crea tu negocio en el Dashboard
                </Link>
              </p>
            </div>
          )}
        </main>
        <Footer />
      </div>
    </div>
    </ErrorBoundary>
  )
}
