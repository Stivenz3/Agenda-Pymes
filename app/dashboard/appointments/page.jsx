"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { db } from "@/lib/db"
import { collection, addDoc, query, where, getDocs, serverTimestamp, doc, getDoc, updateDoc, deleteDoc } from "firebase/firestore"
import { useAuth } from "@/lib/auth-provider"
import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"

export default function AppointmentsPage() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [businesses, setBusinesses] = useState([])
  const [selectedBusiness, setSelectedBusiness] = useState("")
  const [selectedService, setSelectedService] = useState("")
  const [selectedTime, setSelectedTime] = useState("")
  const [services, setServices] = useState([])
  const [timeOptions, setTimeOptions] = useState([])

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
    
    // Obtener todas las citas de los negocios del usuario
    const allAppointments = []
    for (const business of userBusinesses) {
      const appointmentQ = query(collection(db, "appointments"), where("businessId", "==", business.id))
      const appointmentSnap = await getDocs(appointmentQ)
      const businessAppointments = appointmentSnap.docs.map((d) => ({ 
        id: d.id, 
        ...d.data(),
        businessName: business.name 
      }))
      allAppointments.push(...businessAppointments)
    }
    
    // Ordenar por fecha de inicio
    allAppointments.sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
    setItems(allAppointments)
    setLoading(false)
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
        
        setTimeOptions(list)
      }
    }

    loadBusinessData()
  }, [selectedBusiness, businesses, items])

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!selectedBusiness || !selectedService || !selectedTime) {
      alert("Completa todos los campos requeridos")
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
      status: "scheduled",
      createdAt: serverTimestamp(),
    })
    form.reset()
    setSelectedBusiness("")
    setSelectedService("")
    setSelectedTime("")
    await load()
  }

  const handleCancelAppointment = async (appointmentId) => {
    if (confirm("¿Estás seguro de que quieres cancelar esta cita?")) {
      await updateDoc(doc(db, "appointments", appointmentId), { 
        status: "cancelled",
        cancelledAt: serverTimestamp()
      })
      await load()
    }
  }

  const handleCompleteAppointment = async (appointmentId) => {
    await updateDoc(doc(db, "appointments", appointmentId), { 
      status: "completed",
      completedAt: serverTimestamp()
    })
    await load()
  }

  // Función para marcar citas como completadas automáticamente
  useEffect(() => {
    const checkCompletedAppointments = async () => {
      const now = new Date()
      for (const appointment of items) {
        if (appointment.status === 'scheduled' && new Date(appointment.endsAt) < now) {
          await updateDoc(doc(db, "appointments", appointment.id), { 
            status: "completed",
            completedAt: serverTimestamp()
          })
        }
      }
      // Recargar después de actualizar
      if (items.some(apt => apt.status === 'scheduled' && new Date(apt.endsAt) < new Date())) {
        await load()
      }
    }
    
    checkCompletedAppointments()
    // Verificar cada minuto
    const interval = setInterval(checkCompletedAppointments, 60000)
    return () => clearInterval(interval)
  }, [items])

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
      </div>
      <div className="relative z-10">
        <Navbar />
        <main className="pt-20 px-4 max-w-5xl mx-auto pb-20">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Citas</h1>
            <Link href="/dashboard" className="text-sm text-primary underline">Volver al panel</Link>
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
              <CardTitle>Listado</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-muted-foreground">Cargando...</p>
              ) : items.length === 0 ? (
                <p className="text-muted-foreground">No hay citas.</p>
              ) : (
                <ul className="divide-y">
                  {items.map((a) => {
                    const isPast = new Date(a.endsAt) < new Date()
                    const statusColor = {
                      scheduled: isPast ? 'text-orange-600' : 'text-blue-600',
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
                                {a.status === 'scheduled' && isPast ? 'Vencida' : 
                                 a.status === 'scheduled' ? 'Programada' :
                                 a.status === 'completed' ? 'Completada' :
                                 a.status === 'cancelled' ? 'Cancelada' : a.status}
                              </span>
                            </p>
                            {a.client?.phone && (
                              <p className="text-sm text-muted-foreground">Tel: {a.client.phone}</p>
                            )}
                            {a.client?.email && (
                              <p className="text-sm text-muted-foreground">Email: {a.client.email}</p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            {a.status === 'scheduled' && (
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
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    </div>
  )
}


