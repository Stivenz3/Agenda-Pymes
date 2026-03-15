"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { db } from "@/lib/db"
import { collection, addDoc, getDocs, limit, query, where, serverTimestamp, getDoc, doc, setDoc } from "firebase/firestore"
import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/lib/auth-provider"
import { useParams } from "next/navigation"
import ErrorBoundary from "@/components/error-boundary"
import { useDialog } from "@/components/dialog-provider"
import { sendNotificationEvent } from "@/lib/notify"

export default function BusinessBookingPage() {
  const params = useParams()
  const pin = params?.pin
  const { user } = useAuth()
  const { showAlert, showError, showBookingSuccess } = useDialog()
  const [business, setBusiness] = useState(null)
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedService, setSelectedService] = useState("")
  const [selectedTime, setSelectedTime] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [userData, setUserData] = useState(null)

  // Cargar datos del usuario si está autenticado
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

  useEffect(() => {
    const load = async () => {
      if (!pin) {
        setLoading(false)
        return
      }
      setLoading(true)
      try {
        console.log("Loading business with PIN:", pin)
        const q = query(collection(db, "businesses"), where("code", "==", pin), limit(1))
        const snap = await getDocs(q)
        console.log("Query result:", snap.docs.length, "documents found")
        
        if (snap.empty) {
          console.log("No business found with PIN:", pin)
          setBusiness(null)
          setServices([])
          return
        }
        
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }))[0]
        console.log("Business data:", data)
        
        // Validar que el negocio tenga los datos mínimos
        if (!data || !data.name) {
          console.error("Business data is invalid:", data)
          setBusiness(null)
          setServices([])
          return
        }
        
        setBusiness(data)
        setServices(data?.services || [])
      } catch (error) {
        console.error("Error loading business:", error)
        setBusiness(null)
        setServices([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [pin])

  const [existingAppointments, setExistingAppointments] = useState([])

  // Cargar citas existentes
  useEffect(() => {
    const loadAppointments = async () => {
      if (!business?.id) {
        console.log("No business ID, skipping appointments load")
        return
      }
      try {
        console.log("Loading appointments for business:", business.id)
        const q = query(collection(db, "appointments"), where("businessId", "==", business.id))
        const snap = await getDocs(q)
        const appointments = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        console.log("Loaded appointments:", appointments.length)
        setExistingAppointments(appointments)
      } catch (error) {
        console.error("Error loading appointments:", error)
        setExistingAppointments([])
      }
    }
    loadAppointments()
  }, [business?.id])

  const timeOptions = useMemo(() => {
    if (!business?.schedule) return []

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
          const isOccupied = existingAppointments.some(apt => {
            const aptStart = new Date(apt.startsAt)
            const aptEnd = new Date(apt.endsAt)
            return apt.status === 'scheduled' &&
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

    return list
  }, [business?.schedule, existingAppointments])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!user) {
      showAlert("Debes iniciar sesión para hacer reservas.\n\nRegístrate gratis para continuar.", "Acceso requerido", "warning")
      setTimeout(() => {
        window.location.href = "/registro"
      }, 2000)
      return
    }
    if (!selectedService || !selectedTime) {
      showAlert("Selecciona un servicio y horario", "Campos requeridos", "warning")
      return
    }
    
    // Validar que no sea el placeholder de "no services"
    if (selectedService === "no-services") {
      showAlert("Este negocio no tiene servicios configurados. Contacta al administrador.", "Sin servicios disponibles", "warning")
      return
    }
    
    // Validar que haya servicios disponibles
    if (services.length === 0) {
      showAlert("Este negocio no tiene servicios configurados. Contacta al administrador.", "Sin servicios disponibles", "warning")
      return
    }

    setIsSubmitting(true)
    try {
      const form = e.currentTarget
      const serviceId = selectedService
      const clientName = form.clientName.value
      const clientPhone = form.clientPhone.value
      const clientEmail = form.clientEmail.value
      const startsAtISO = selectedTime
      const duration = Number(services.find((s) => s.id === serviceId)?.durationMinutes || 30)
      const endsAt = new Date(new Date(startsAtISO).getTime() + duration * 60000).toISOString()

          // Verificar que la fecha sea futura
          if (new Date(startsAtISO) <= new Date()) {
            showAlert("No puedes reservar en el pasado. Elige una fecha futura.", "Fecha inválida", "warning")
            return
          }

          // Validar que todos los campos requeridos estén presentes
          if (!business?.id || !business?.name) {
            showError("Información del negocio incompleta. Contacta al administrador.")
            return
          }

      const appointmentData = {
        businessId: business.id,
        businessName: business.name || "Negocio",
        businessAddress: business.address || "Dirección no disponible",
        client: { name: clientName, phone: clientPhone, email: clientEmail, uid: user?.uid || null },
        clientName: clientName,
        clientPhone: clientPhone,
        clientEmail: clientEmail,
        serviceId,
        serviceName: services.find((s) => s.id === serviceId)?.name || "Servicio",
        date: new Date(startsAtISO),
        startsAt: startsAtISO,
        endsAt,
        status: "pending",
        createdAt: serverTimestamp(),
      }

      // Solo agregar clientId si el usuario está logueado
      if (user?.uid) {
        appointmentData.clientId = user.uid
      }

      const createdRef = await addDoc(collection(db, "appointments"), appointmentData)
      form.reset()
      setSelectedService("")
      setSelectedTime("")
      // Notificar al cliente (email + WhatsApp) sobre creación de reserva
      try {
        await sendNotificationEvent({
          event: "appointment_created",
          toEmail: clientEmail || undefined,
          toPhone: (clientPhone || "").replace(/\D/g, "") || undefined,
          data: {
            appointmentId: createdRef.id,
            businessName: business.name,
            clientName,
            clientPhone,
            serviceName: services.find((s) => s.id === serviceId)?.name || "Servicio",
            dateText: new Date(startsAtISO).toLocaleString("es-CO", { timeZone: business.timezone || "America/Bogota" })
          }
        })
        // Notificar al dueño del negocio si tenemos su contacto
        if (business.ownerUid || business.ownerEmail) {
          try {
            let ownerEmail = business.ownerEmail || null
            let ownerPhone = null
            if (business.ownerUid) {
              const ownerDoc = await getDoc(doc(db, "users", business.ownerUid))
              const owner = ownerDoc.exists() ? ownerDoc.data() : null
              if (owner) {
                ownerEmail = owner.email || ownerEmail
                ownerPhone = owner.phone || null
              }
            }
            if (ownerEmail || ownerPhone) {
              await sendNotificationEvent({
                event: "appointment_created",
                toEmail: ownerEmail || undefined,
                toPhone: (ownerPhone || "").replace(/\D/g, "") || undefined,
                data: {
                  appointmentId: createdRef.id,
                  businessName: business.name,
                  clientName,
                  clientPhone,
                  serviceName: services.find((s) => s.id === serviceId)?.name || "Servicio",
                  dateText: new Date(startsAtISO).toLocaleString("es-CO", { timeZone: business.timezone || "America/Bogota" })
                }
              })
            }
          } catch (e) {
            console.error("notify owner appointment_created error", e)
          }
        }
      } catch (e) {
        console.error("notify appointment_created error", e)
      }

      showBookingSuccess(business.name)

      // Guardar negocio en "Mis negocios" del usuario para no volver a pedir el PIN
      if (user?.uid && business?.id && business?.code) {
        try {
          const savedRef = doc(db, "users", user.uid, "savedBusinesses", business.id)
          await setDoc(savedRef, {
            businessId: business.id,
            businessName: business.name || "Negocio",
            code: business.code,
            address: business.address || "",
            savedAt: serverTimestamp(),
          }, { merge: true })
        } catch (e) {
          console.error("Error saving business to user list:", e)
        }
      }
      
      // Redirigir a Mis Citas después de crear la reserva
      setTimeout(() => {
        window.location.href = "/mis-citas"
      }, 2000)
    } catch (error) {
      console.error("Error creating appointment:", error)
      showError("Error al crear la reserva. Intenta de nuevo.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ErrorBoundary>
      <div className="relative min-h-screen">
        <div className="fixed inset-0 z-0">
          <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
        </div>
      <div className="relative z-10">
        <Navbar />
        <main className="pt-20 px-4 max-w-3xl mx-auto pb-20">
          <h1 className="text-3xl font-bold mb-4">Reservar en {business?.name || 'PIN: ' + pin}</h1>
          {loading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Cargando negocio con PIN: {pin}...</p>
            </div>
          ) : !business ? (
            <div className="text-center py-8">
              <p className="text-destructive text-lg font-semibold mb-2">❌ Negocio no encontrado</p>
              <p className="text-muted-foreground mb-4">No se encontró un negocio con el PIN: {pin}</p>
              <p className="text-sm text-muted-foreground">Verifica que el PIN sea correcto o contacta al negocio.</p>
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Crear reserva</CardTitle>
                {!user ? (
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">🔐</div>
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
                ) : (
                  <p className="text-sm text-green-600 dark:text-green-400">
                    
                  </p>
                )}
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {!user && (
                    <div className="md:col-span-2 bg-muted border border-border rounded-lg p-4 text-center">
                      <p className="text-sm text-muted-foreground mb-2">
                        🔒 Formulario bloqueado
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Inicia sesión para desbloquear el formulario de reservas
                      </p>
                    </div>
                  )}
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium">Servicio</label>
                    <Select value={selectedService} onValueChange={setSelectedService} required disabled={!user}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Selecciona un servicio" />
                      </SelectTrigger>
                      <SelectContent>
                        {services.length === 0 ? (
                          <SelectItem value="no-services" disabled>No hay servicios configurados</SelectItem>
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
                    <Select value={selectedTime} onValueChange={setSelectedTime} required disabled={!user}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Selecciona fecha y hora" />
                      </SelectTrigger>
                      <SelectContent>
                        {timeOptions.map((t) => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Nombre</label>
                    <Input 
                      name="clientName" 
                      placeholder="Tu nombre" 
                      className="mt-1" 
                      defaultValue={userData?.name || ""}
                      disabled={!user}
                      required 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Teléfono</label>
                    <Input 
                      name="clientPhone" 
                      placeholder="300 000 0000" 
                      className="mt-1" 
                      defaultValue={userData?.phone || ""}
                      disabled={!user}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input 
                      name="clientEmail" 
                      type="email" 
                      placeholder="tu@email.com" 
                      className="mt-1" 
                      defaultValue={userData?.email || ""}
                      disabled={!user}
                      required 
                    />
                  </div>
                  <div className="md:col-span-2 flex items-end">
                    <Button type="submit" className="w-full" disabled={isSubmitting || !user}>
                      {!user ? "Inicia sesión para reservar" : isSubmitting ? "Creando reserva..." : "Reservar"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </main>
        <Footer />
      </div>
    </div>
    </ErrorBoundary>
  )
}
