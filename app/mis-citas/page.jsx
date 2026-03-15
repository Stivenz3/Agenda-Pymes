"use client"

import { useAuth } from "@/lib/auth-provider"
import { db } from "@/lib/db"
import { collection, query, where, onSnapshot, doc, getDoc, updateDoc, serverTimestamp, getDocs, limit } from "firebase/firestore"
import { useDialog } from "@/components/dialog-provider"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, MapPin, User, X, MessageSquare } from "lucide-react"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import Squares from "@/components/squares"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { sendNotificationEvent } from "@/lib/notify"

export default function MisCitasPage() {
  const { user, loading: authLoading } = useAuth()
  const { showSuccess, showError } = useDialog()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [hasBusinesses, setHasBusinesses] = useState(false)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [cancelReason, setCancelReason] = useState("")

  useEffect(() => {
    if (!user) return
    const q = query(collection(db, "businesses"), where("ownerUid", "==", user.uid), limit(1))
    getDocs(q).then((snap) => setHasBusinesses(!snap.empty))
  }, [user])

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    // Consultar citas donde el usuario es el cliente
    const q = query(
      collection(db, "appointments"),
      where("client.uid", "==", user.uid)
    )

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const appointmentsData = []
      for (const docSnap of snapshot.docs) {
        const appointment = { id: docSnap.id, ...docSnap.data() }
        
        // Obtener información del negocio y servicio
        if (appointment.businessId) {
          try {
            const businessDoc = await getDoc(doc(db, "businesses", appointment.businessId))
            if (businessDoc.exists()) {
              const business = businessDoc.data()
              appointment.businessName = business.name
              appointment.businessAddress = business.address
              
              // Buscar el servicio
              const service = business.services?.find(s => s.id === appointment.serviceId)
              if (service) {
                appointment.serviceName = service.name
                appointment.servicePrice = service.price
                appointment.serviceDuration = service.durationMinutes
              }
            }
          } catch (error) {
            console.error("Error loading business data:", error)
          }
        }
        
        appointmentsData.push(appointment)
      }
      
      // Ordenar por fecha de inicio
      appointmentsData.sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
      setAppointments(appointmentsData)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [user])

  const handleCancelAppointment = async () => {
    if (!selectedAppointment) return

    try {
      await updateDoc(doc(db, "appointments", selectedAppointment.id), {
        status: "cancelled",
        cancelledAt: serverTimestamp(),
        cancelledBy: "client",
        cancelReason: cancelReason || "Sin motivo especificado"
      })

      try {
        await sendNotificationEvent({
          event: "appointment_cancelled_by_client",
          toEmail: selectedAppointment.clientEmail || undefined,
          toPhone: (selectedAppointment.clientPhone || "").replace(/\D/g, "") || undefined,
          data: {
            businessName: selectedAppointment.businessName,
            clientName: selectedAppointment.clientName,
            reason: cancelReason || "",
            dateText: (selectedAppointment.startsAt?.toDate ? selectedAppointment.startsAt.toDate() : new Date(selectedAppointment.startsAt)).toLocaleString("es-CO", { timeZone: selectedAppointment.timezone || "America/Bogota" })
          }
        })
        // Notificar al dueño
        if (selectedAppointment.businessId) {
          try {
            const bizDoc = await getDoc(doc(db, "businesses", selectedAppointment.businessId))
            const biz = bizDoc.exists() ? bizDoc.data() : null
            if (biz?.ownerUid || biz?.ownerEmail) {
              let ownerEmail = biz.ownerEmail || null
              let ownerPhone = null
              if (biz.ownerUid) {
                const ownerDoc = await getDoc(doc(db, "users", biz.ownerUid))
                const owner = ownerDoc.exists() ? ownerDoc.data() : null
                if (owner) {
                  ownerEmail = owner.email || ownerEmail
                  ownerPhone = owner.phone || null
                }
              }
              if (ownerEmail || ownerPhone) {
                await sendNotificationEvent({
                  event: "appointment_cancelled_by_client",
                  toEmail: ownerEmail || undefined,
                  toPhone: (ownerPhone || "").replace(/\D/g, "") || undefined,
                  data: {
                    businessName: selectedAppointment.businessName,
                    clientName: selectedAppointment.clientName,
                    reason: cancelReason || "",
                    dateText: (selectedAppointment.startsAt?.toDate ? selectedAppointment.startsAt.toDate() : new Date(selectedAppointment.startsAt)).toLocaleString("es-CO", { timeZone: selectedAppointment.timezone || "America/Bogota" })
                  }
                })
              }
            }
          } catch (e) {
            console.error("notify owner appointment_cancelled_by_client error", e)
          }
        }
      } catch (e) {
        console.error("notify appointment_cancelled_by_client error", e)
      }

      setCancelDialogOpen(false)
      setSelectedAppointment(null)
      setCancelReason("")
      showSuccess("Cita cancelada exitosamente")
    } catch (error) {
      console.error("Error cancelando cita:", error)
      showError("Error al cancelar la cita. Intenta de nuevo.")
    }
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return "Fecha no disponible"
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    return date.toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    })
  }

  const formatTime = (timestamp) => {
    if (!timestamp) return "Hora no disponible"
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    return date.toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit"
    })
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "confirmed":
        return <Badge className="bg-green-100 text-green-800">Confirmada</Badge>
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">Pendiente</Badge>
      case "cancelled":
        return <Badge className="bg-red-100 text-red-800">Cancelada</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  if (authLoading) {
    return (
      <div className="relative min-h-screen flex flex-col">
        <div className="fixed inset-0 z-0">
          <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
        </div>
        <div className="relative z-10 flex flex-col min-h-screen">
          <Navbar />
          <main className="pt-20 px-4 max-w-4xl mx-auto flex-1 pb-20 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </main>
          <Footer />
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="relative min-h-screen flex flex-col">
        <div className="fixed inset-0 z-0">
          <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
        </div>
        <div className="relative z-10 flex flex-col min-h-screen">
          <Navbar />
          <main className="pt-20 px-4 max-w-4xl mx-auto flex-1 pb-20">
            <div className="text-center py-12">
              <h1 className="text-2xl font-bold mb-4">Acceso requerido</h1>
              <p className="text-muted-foreground mb-6">
                Necesitas iniciar sesión para ver tus citas.
              </p>
              <Button asChild>
                <a href="/login">Iniciar sesión</a>
              </Button>
            </div>
          </main>
          <Footer />
        </div>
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
        <main className="pt-20 px-4 max-w-4xl mx-auto flex-1 pb-20">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Mis Citas</h1>
          <p className="text-muted-foreground">
            Gestiona tus citas pendientes y confirmadas (como cliente)
          </p>
          
          {hasBusinesses && (
            <div className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">También eres dueño de negocio</h3>
                  <p className="text-sm text-muted-foreground">
                    Administra las citas dentro tus negocios
                  </p>
                </div>
                <Button asChild>
                  <a href="/dashboard/appointments">Administrar Citas</a>
                </Button>
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-4">Cargando citas...</p>
          </div>
        ) : appointments.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No tienes citas</h3>
              <p className="text-muted-foreground mb-4">
                Aún no has reservado ninguna cita.
              </p>
              <Button asChild>
                <a href="/reservar">Reservar mi primera cita</a>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <Card key={appointment.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {appointment.serviceName || 'Servicio no especificado'}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {appointment.businessName}
                      </p>
                      {appointment.serviceDuration && (
                        <p className="text-xs text-muted-foreground">
                          Duración: {appointment.serviceDuration} minutos
                        </p>
                      )}
                      {appointment.servicePrice && (
                        <p className="text-xs text-muted-foreground">
                          Precio: ${appointment.servicePrice.toLocaleString()}
                        </p>
                      )}
                    </div>
                    {getStatusBadge(appointment.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">{formatDate(appointment.date)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">{formatTime(appointment.date)}</span>
                    </div>
                    {appointment.businessAddress && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{appointment.businessAddress}</span>
                      </div>
                    )}
                    {appointment.clientName && (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{appointment.clientName}</span>
                      </div>
                    )}
                  </div>

                  {appointment.notes && (
                    <div className="mb-4">
                      <Label className="text-sm font-medium">Notas:</Label>
                      <p className="text-sm text-muted-foreground mt-1">{appointment.notes}</p>
                    </div>
                  )}

                  {appointment.status !== "cancelled" && (
                    <div className="flex gap-2">
                      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedAppointment(appointment)}
                            className="text-red-600 border-red-200 hover:bg-red-50"
                          >
                            <X className="w-4 h-4 mr-2" />
                            Cancelar
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Cancelar cita</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                              ¿Estás seguro de que quieres cancelar esta cita?
                            </p>
                            <div>
                              <Label htmlFor="cancel-reason">Motivo de cancelación (opcional)</Label>
                              <Textarea
                                id="cancel-reason"
                                placeholder="Ej: Cambio de planes, conflicto de horario..."
                                value={cancelReason}
                                onChange={(e) => setCancelReason(e.target.value)}
                                className="mt-2"
                              />
                            </div>
                            <div className="flex gap-2 justify-end">
                              <Button
                                variant="outline"
                                onClick={() => {
                                  setCancelDialogOpen(false)
                                  setSelectedAppointment(null)
                                  setCancelReason("")
                                }}
                              >
                                No cancelar
                              </Button>
                              <Button
                                onClick={handleCancelAppointment}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Sí, cancelar
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
      <Footer />
      </div>
    </div>
  )
}
