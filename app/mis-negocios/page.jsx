"use client"

import { useAuth } from "@/lib/auth-provider"
import { db } from "@/lib/db"
import { collection, onSnapshot, doc, deleteDoc, getDocs } from "firebase/firestore"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import Squares from "@/components/squares"
import Link from "next/link"
import { Building2, MapPin, Calendar, Trash2 } from "lucide-react"
import { useDialog } from "@/components/dialog-provider"

export default function MisNegociosPage() {
  const { user, loading: authLoading } = useAuth()
  const { showSuccess, showError, showConfirm } = useDialog()
  const [saved, setSaved] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setSaved([])
      setLoading(false)
      return
    }
    const ref = collection(db, "users", user.uid, "savedBusinesses")
    const unsubscribe = onSnapshot(ref, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      setSaved(list)
      setLoading(false)
    })
    return () => unsubscribe()
  }, [user])

  const handleRemove = (businessId, businessName) => {
    showConfirm(
      `¿Quitar "${businessName}" de tu lista? Podrás volver a agregarlo la próxima vez que reserves.`,
      "Quitar negocio",
      async () => {
        try {
          await deleteDoc(doc(db, "users", user.uid, "savedBusinesses", businessId))
          showSuccess("Negocio quitado de tu lista")
        } catch (e) {
          console.error(e)
          showError("No se pudo quitar. Intenta de nuevo.")
        }
      }
    )
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="pt-20 px-4 max-w-4xl mx-auto flex-1 pb-20 flex items-center justify-center">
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
        <main className="pt-20 px-4 max-w-4xl mx-auto flex-1 pb-20">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold mb-4">Acceso requerido</h1>
            <p className="text-muted-foreground mb-6">Inicia sesión para ver tus negocios guardados.</p>
            <Button asChild>
              <Link href="/login">Iniciar sesión</Link>
            </Button>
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
        <main className="pt-20 px-4 max-w-2xl mx-auto flex-1 pb-20">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Mis negocios guardados</h1>
            <p className="text-muted-foreground">
              Negocios donde ya has reservado. Elige uno para volver a reservar sin escribir el PIN.
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-4">Cargando...</p>
            </div>
          ) : saved.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">
                    Aún no tienes negocios guardados. Cuando hagas una reserva, el negocio se agregará aquí y no tendrás que volver a ingresar el PIN.
                  </p>
                  <Button asChild>
                    <Link href="/reservar">Ir a reservar</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <ul className="space-y-3">
              {saved.map((b) => (
                <li key={b.id}>
                  <Card>
                    <CardContent className="p-4 flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-5 h-5 text-primary shrink-0" />
                          <h3 className="font-semibold truncate">{b.businessName}</h3>
                        </div>
                        {b.address && (
                          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                            <MapPin className="w-4 h-4 shrink-0" />
                            <span className="truncate">{b.address}</span>
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">PIN: {b.code}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button size="sm" asChild>
                          <Link href={`/b/${b.code}`} className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            Reservar
                          </Link>
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => handleRemove(b.id, b.businessName)}
                          aria-label="Quitar de la lista"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8 text-center">
            <Button variant="outline" asChild>
              <Link href="/reservar">Buscar otro negocio por PIN</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}
