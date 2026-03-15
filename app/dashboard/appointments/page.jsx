"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { db } from "@/lib/db"
import { collection, addDoc, query, where, getDocs, serverTimestamp, doc, getDoc, updateDoc, deleteDoc, onSnapshot, orderBy } from "firebase/firestore"
import { useAuth } from "@/lib/auth-provider"
import { useEffect, useState } from "react"
import { useDialog } from "@/components/dialog-provider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { sendNotificationEvent } from "@/lib/notify"

export default function AppointmentsPage() {
  const { user, loading: authLoading } = useAuth()
  const { showSuccess, showError, showConfirm, showAlert } = useDialog()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [businesses, setBusinesses] = useState([])
  const [selectedBusiness, setSelectedBusiness] = useState("")
  const [selectedService, setSelectedService] = useState("")
  const [selectedTime, setSelectedTime] = useState("")
  const [services, setServices] = useState([])
  const [timeOptions, setTimeOptions] = useState([])
  const [userData, setUserData] = useState(null)
  const [sortOrder, setSortOrder] = useState("recent") // "recent" = más recientes primero, "upcoming" = próximas por fecha

  useEffect(() => {
    const loadUserData = async () => {
      if (!user) {
        setUserData(null)
        return
      }
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid))
        if (userDoc.exists()) {
          setUserData(userDoc.data())
        }
      } catch (error) {
        console.error("Error loading user data:", error)
      }
    }
    loadUserData()
  }, [user])

  const handleConfirmAppointment = async (appointmentId) => {
    try {
      await updateDoc(doc(db, "appointments", appointmentId), {
        status: "confirmed",
        confirmedAt: serverTimestamp()
      })
      try {
        const a = items.find(x => x.id === appointmentId)
        if (a) {
          // Notificar al cliente
          await sendNotificationEvent({
            event: "appointment_confirmed",
            toEmail: a.clientEmail || undefined,
            toPhone: (a.clientPhone || "").replace(/\D/g, "") || undefined,
            data: {
              businessName: a.businessName,
              serviceName: a.serviceName,
              dateText: (a.startsAt?.toDate ? a.startsAt.toDate() : new Date(a.startsAt)).toLocaleString("es-CO", { timeZone: a.timezone || "America/Bogota" })
            }
          })

          // Notificar al dueño del negocio
          if (a.businessId) {
            try {
              const bizDoc = await getDoc(doc(db, "businesses", a.businessId))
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
                    event: "appointment_confirmed",
                    toEmail: ownerEmail || undefined,
                    toPhone: (ownerPhone || "").replace(/\D/g, "") || undefined,
                    data: {
                      businessName: a.businessName,
                      serviceName: a.serviceName,
                      dateText: (a.startsAt?.toDate ? a.startsAt.toDate() : new Date(a.startsAt)).toLocaleString("es-CO", { timeZone: a.timezone || "America/Bogota" })
                    }
                  })
                }
              }
            } catch (e) {
              console.error("notify owner appointment_confirmed error", e)
            }
          }
        }
      } catch (e) {
        console.error("notify appointment_confirmed error", e)
      }
      showSuccess("Cita confirmada exitosamente")
    } catch (error) {
      console.error("Error confirming appointment:", error)
      showError("Error al confirmar la cita")
    }
  }


  const load = async () => {
    if (!user) return
    setLoading(true)
    
    // Primero obtener los negocios del usuario
    const businessQ = query(collection(db, "businesses"), where("ownerUid", "==", user.uid))
    const businessSnap = await getDocs(businessQ)
    const userBusinesses = businessSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
    setBusinesses(userBusinesses)
    
    if (userBusinesses.length === 0) {
      setItems([])
      setLoading(false)
      return
    }
    
    // Configurar listener en tiempo real para todas las citas de los negocios del usuario
    const businessIds = userBusinesses.map(b => b.id)
    const appointmentQ = query(
      collection(db, "appointments"),
      where("businessId", "in", businessIds)
    )
    
    const unsubscribe = onSnapshot(appointmentQ, (snapshot) => {
      const allAppointments = []
      snapshot.forEach((doc) => {
        const appointment = { id: doc.id, ...doc.data() }
        // Agregar el nombre del negocio, dirección y servicio
        const business = userBusinesses.find(b => b.id === appointment.businessId)
        if (business) {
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
        allAppointments.push(appointment)
      })
      
      // Ordenar por defecto: más recientes primero (por creación)
      const byCreated = (x, y) => {
        const tx = x.createdAt?.toDate ? x.createdAt.toDate().getTime() : new Date(x.createdAt || 0).getTime()
        const ty = y.createdAt?.toDate ? y.createdAt.toDate().getTime() : new Date(y.createdAt || 0).getTime()
        return ty - tx
      }
      allAppointments.sort(byCreated)
      setItems(allAppointments)
      setLoading(false)
    })
    
    // Retornar función de limpieza
    return unsubscribe
  }

  // Cargar servicios y horarios cuando se selecciona un negocio
  useEffect(() => {
    const loadBusinessData = async () => {
      if (!selectedBusiness) {
        setServices([])
        setTimeOptions([])
        return
      }

      const business = businesses.find(b => b.id === selectedBusiness)
      if (!business) return

      // Cargar servicios del negocio
      setServices(business.services || [])

      // Generar horarios disponibles
      if (business.schedule) {
        const now = new Date()
        const list = []
        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
        
        // Generar slots para los próximos 30 días
        for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
          const date = new Date(now)
          date.setDate(date.getDate() + dayOffset)
          date.setHours(0, 0, 0, 0)
          
          const dayName = dayNames[date.getDay()]
          const daySchedule = business.schedule[dayName]
          
          if (!daySchedule?.enabled) continue
          
          const [startHour, startMin] = daySchedule.startTime.split(':').map(Number)
          const [endHour, endMin] = daySchedule.endTime.split(':').map(Number)
          
          const startTime = new Date(date)
          startTime.setHours(startHour, startMin, 0, 0)
          
          const endTime = new Date(date)
          endTime.setHours(endHour, endMin, 0, 0)
          
          // Generar slots de 30 minutos
          for (let slot = startTime; slot < endTime; slot.setMinutes(slot.getMinutes() + 30)) {
            // Solo incluir slots futuros
            if (slot > now) {
              // Verificar si el slot está ocupado
              const slotEnd = new Date(slot.getTime() + 30 * 60000)
              const isOccupied = items.some(apt => {
                const aptStart = new Date(apt.startsAt)
                const aptEnd = new Date(apt.endsAt)
                return apt.status === 'confirmed' && 
                       ((slot >= aptStart && slot < aptEnd) || 
                        (slotEnd > aptStart && slotEnd <= aptEnd) ||
                        (slot <= aptStart && slotEnd >= aptEnd))
              })
              
              if (!isOccupied) {
                list.push({ 
                  value: slot.toISOString(), 
                  label: slot.toLocaleString('es-ES', { 
                    weekday: 'short', 
                    day: 'numeric', 
                    month: 'short', 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })
                })
              }
            }
          }
        }
        
        setTimeOptions(list)
      }
    }

    loadBusinessData()
  }, [selectedBusiness, businesses, items])

  useEffect(() => {
    let unsubscribe
    const setupListener = async () => {
      unsubscribe = await load()
    }
    
    setupListener()
    
    return () => {
      if (unsubscribe) {
        unsubscribe()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!selectedBusiness || !selectedService || !selectedTime) {
      showAlert("Completa todos los campos requeridos", "Campos requeridos", "warning")
      return
    }
    const form = e.currentTarget
    const businessId = selectedBusiness
    const clientName = form.clientName.value.trim()
    const clientPhone = form.clientPhone.value.trim()
    const clientEmail = form.clientEmail.value.trim()
    const startsAtISO = selectedTime
    const duration = Number(services.find((s) => s.id === selectedService)?.durationMinutes || 30)
    const endsAt = new Date(new Date(startsAtISO).getTime() + duration * 60000).toISOString()
    
    await addDoc(collection(db, "appointments"), {
      businessId,
      client: { name: clientName, phone: clientPhone, email: clientEmail, uid: user.uid },
      serviceId: selectedService,
      startsAt: startsAtISO,
      endsAt,
      status: "confirmed",
      createdAt: serverTimestamp(),
    })
    form.reset()
    setSelectedBusiness("")
    setSelectedService("")
    setSelectedTime("")
    // No necesitamos recargar manualmente, el listener en tiempo real se encarga
  }

  const handleCancelAppointment = async (appointmentId) => {
    showConfirm(
      "¿Estás seguro de que quieres cancelar esta cita?",
      "Cancelar cita",
      async () => {
        await cancelAppointment(appointmentId)
      }
    )
  }

  const cancelAppointment = async (appointmentId) => {
    
    try {
      await updateDoc(doc(db, "appointments", appointmentId), {
        status: "cancelled",
        cancelledAt: serverTimestamp(),
        cancelledBy: "business"
      })
      try {
        const a = items.find(x => x.id === appointmentId)
        if (a) {
          // Notificar al cliente
          await sendNotificationEvent({
            event: "appointment_cancelled_by_business",
            toEmail: a.clientEmail || undefined,
            toPhone: (a.clientPhone || "").replace(/\D/g, "") || undefined,
            data: {
              businessName: a.businessName,
              reason: a.cancelReason || "",
              dateText: (a.startsAt?.toDate ? a.startsAt.toDate() : new Date(a.startsAt)).toLocaleString("es-CO", { timeZone: a.timezone || "America/Bogota" })
            }
          })

          // Notificar al dueño
          if (a.businessId) {
            try {
              const bizDoc = await getDoc(doc(db, "businesses", a.businessId))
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
                    event: "appointment_cancelled_by_business",
                    toEmail: ownerEmail || undefined,
                    toPhone: (ownerPhone || "").replace(/\D/g, "") || undefined,
                    data: {
                      businessName: a.businessName,
                      reason: a.cancelReason || "",
                      dateText: (a.startsAt?.toDate ? a.startsAt.toDate() : new Date(a.startsAt)).toLocaleString("es-CO", { timeZone: a.timezone || "America/Bogota" })
                    }
                  })
                }
              }
            } catch (e) {
              console.error("notify owner appointment_cancelled_by_business error", e)
            }
          }
        }
      } catch (e) {
        console.error("notify appointment_cancelled_by_business error", e)
      }
      showSuccess("Cita cancelada exitosamente")
      // No necesitamos recargar manualmente, el listener en tiempo real se encarga
    } catch (error) {
      console.error("Error cancelling appointment:", error)
      showError("Error al cancelar la cita")
    }
  }

  const handleDeleteAppointment = async (appointmentId) => {
    showConfirm(
      "¿Estás seguro de que quieres eliminar permanentemente esta cita? Esta acción no se puede deshacer.",
      "Eliminar cita permanentemente",
      async () => {
        await deleteAppointment(appointmentId)
      }
    )
  }

  const deleteAppointment = async (appointmentId) => {
    
    try {
      await deleteDoc(doc(db, "appointments", appointmentId))
      showSuccess("Cita eliminada exitosamente")
      // No necesitamos recargar manualmente, el listener en tiempo real se encarga
    } catch (error) {
      console.error("Error deleting appointment:", error)
      showError("Error al eliminar la cita")
    }
  }

  const handleCompleteAppointment = async (appointmentId) => {
    await updateDoc(doc(db, "appointments", appointmentId), { 
      status: "completed",
      completedAt: serverTimestamp()
    })
    // No necesitamos recargar manualmente, el listener en tiempo real se encarga
  }

  // Función para marcar citas como completadas automáticamente
  useEffect(() => {
    const checkCompletedAppointments = async () => {
      const now = new Date()
      for (const appointment of items) {
        if (appointment.status === 'confirmed' && new Date(appointment.endsAt) < now) {
          await updateDoc(doc(db, "appointments", appointment.id), { 
            status: "completed",
            completedAt: serverTimestamp()
          })
        }
      }
      // Recargar después de actualizar
      if (items.some(apt => apt.status === 'confirmed' && new Date(apt.endsAt) < new Date())) {
        // No necesitamos recargar manualmente, el listener en tiempo real se encarga
      }
    }
    
    checkCompletedAppointments()
    // Verificar cada minuto
    const interval = setInterval(checkCompletedAppointments, 60000)
    return () => clearInterval(interval)
  }, [items])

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
            <p className="text-muted-foreground mb-6">
              Necesitas iniciar sesión para acceder a esta página.
            </p>
            <Button asChild>
              <a href="/login">Iniciar sesión</a>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (loading || (user && userData === null)) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="pt-20 px-4 max-w-4xl mx-auto flex-1 pb-20">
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
    <div className="relative min-h-screen">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
      </div>
      <div className="relative z-10">
        <Navbar />
        <main className="pt-20 px-4 max-w-5xl mx-auto pb-20">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Administrar Citas</h1>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard">Volver al panel</Link>
            </Button>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Crear cita rápida</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-sm font-medium">Negocio</label>
                  <Select value={selectedBusiness} onValueChange={setSelectedBusiness} required>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecciona un negocio" />
                    </SelectTrigger>
                    <SelectContent>
                      {businesses.map((business) => (
                        <SelectItem key={business.id} value={business.id}>
                          {business.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {selectedBusiness && (
                  <>
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium">Servicio</label>
                      <Select value={selectedService} onValueChange={setSelectedService} required>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Selecciona un servicio" />
                        </SelectTrigger>
                        <SelectContent>
                          {services.length === 0 ? (
                            <SelectItem value="" disabled>No hay servicios configurados</SelectItem>
                          ) : (
                            services.map((s) => (
                              <SelectItem key={s.id} value={s.id}>
                                {s.name} · {s.durationMinutes}m {s.price ? `· $${s.price.toLocaleString()}` : ''}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium">Fecha y hora</label>
                      <Select value={selectedTime} onValueChange={setSelectedTime} required>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Selecciona fecha y hora" />
                        </SelectTrigger>
                        <SelectContent>
                          {timeOptions.length === 0 ? (
                            <SelectItem value="" disabled>No hay horarios disponibles</SelectItem>
                          ) : (
                            timeOptions.map((t) => (
                              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
                
                <div>
                  <label className="text-sm font-medium">Cliente</label>
                  <Input name="clientName" placeholder="Nombre" className="mt-1" required />
                </div>
                <div>
                  <label className="text-sm font-medium">Teléfono</label>
                  <Input name="clientPhone" placeholder="300 000 0000" className="mt-1" />
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input name="clientEmail" type="email" placeholder="cliente@email.com" className="mt-1" />
                </div>
                <div className="md:col-span-2 flex items-end">
                  <Button type="submit" className="w-full" disabled={!selectedBusiness || !selectedService || !selectedTime}>
                    Crear cita
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <CardTitle>Listado</CardTitle>
                <Select value={sortOrder} onValueChange={setSortOrder}>
                  <SelectTrigger className="w-[240px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recent">Más recientes primero</SelectItem>
                    <SelectItem value="upcoming">Próximas por fecha de cita</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-muted-foreground">Cargando...</p>
              ) : (() => {
                const sorted = sortOrder === "upcoming"
                  ? [...items].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
                  : [...items].sort((a, b) => {
                      const ta = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : new Date(a.createdAt || 0).getTime()
                      const tb = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : new Date(b.createdAt || 0).getTime()
                      return tb - ta
                    })
                return sorted.length === 0 ? (
                  <p className="text-muted-foreground">No hay citas.</p>
                ) : (
                  <ul className="divide-y">
                    {sorted.map((a) => {
                    const isPast = new Date(a.endsAt) < new Date()
                    const statusColor = {
                      pending: 'text-yellow-600',
                      confirmed: isPast ? 'text-orange-600' : 'text-green-600',
                      completed: 'text-green-600',
                      cancelled: 'text-red-600'
                    }
                    
                    return (
                      <li key={a.id} className="py-3">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-medium">{a.client?.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(a.startsAt).toLocaleDateString('es-ES', { 
                                weekday: 'short', 
                                day: 'numeric', 
                                month: 'short' 
                              })} a las {new Date(a.startsAt).toLocaleTimeString('es-ES', { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {a.businessName} · 
                              <span className={`font-medium ${statusColor[a.status] || 'text-gray-600'}`}>
                                {a.status === 'pending' ? 'Pendiente' :
                                 a.status === 'confirmed' && isPast ? 'Vencida' :
                                 a.status === 'confirmed' ? 'Confirmada' :
                                 a.status === 'completed' ? 'Completada' :
                                 a.status === 'cancelled' ? 'Cancelada' : a.status}
                              </span>
                            </p>
                            {a.serviceName && (
                              <p className="text-sm text-muted-foreground">
                                Servicio: {a.serviceName}
                                {a.serviceDuration && ` (${a.serviceDuration} min)`}
                                {a.servicePrice && ` - $${a.servicePrice.toLocaleString()}`}
                              </p>
                            )}
                            {a.businessAddress && (
                              <p className="text-sm text-muted-foreground">
                                Lugar: {a.businessAddress}
                              </p>
                            )}
                            {a.client?.phone && (
                              <p className="text-sm text-muted-foreground">Tel: {a.client.phone}</p>
                            )}
                            {a.client?.email && (
                              <p className="text-sm text-muted-foreground">Email: {a.client.email}</p>
                            )}
                            {a.status === 'cancelled' && a.cancelReason && (
                              <div className="mt-2 p-3 bg-destructive/5 border border-destructive/20 rounded-lg text-sm">
                                <p className="font-medium text-destructive mb-1">Motivo de cancelación:</p>
                                <p className="text-foreground mb-2">{a.cancelReason}</p>
                                {a.cancelledBy === 'client' && (
                                  <p className="text-muted-foreground text-xs">Cancelada por el cliente</p>
                                )}
                                {a.cancelledBy === 'business' && (
                                  <p className="text-muted-foreground text-xs">Cancelada por el negocio</p>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2">
                            {a.status === 'pending' && (
                              <>
                                <Button 
                                  size="sm" 
                                  onClick={() => handleConfirmAppointment(a.id)}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  Confirmar
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="destructive" 
                                  onClick={() => handleCancelAppointment(a.id)}
                                >
                                  Cancelar
                                </Button>
                              </>
                            )}
                            {a.status === 'confirmed' && (
                              <>
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  onClick={() => handleCompleteAppointment(a.id)}
                                >
                                  Completar
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="destructive" 
                                  onClick={() => handleCancelAppointment(a.id)}
                                >
                                  Cancelar
                                </Button>
                              </>
                            )}
                            {(a.status === 'completed' || a.status === 'cancelled') && (
                              <Button 
                                size="sm" 
                                variant="destructive" 
                                onClick={() => handleDeleteAppointment(a.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Eliminar
                              </Button>
                            )}
                          </div>
                        </div>
                      </li>
                    )
                  })}
                  </ul>
                )
              })()}
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    </div>
  )
}


