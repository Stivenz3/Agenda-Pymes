"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { db } from "@/lib/db"
import { collection, query, where, getDocs, doc, getDoc, onSnapshot } from "firebase/firestore"
import { useAuth } from "@/lib/auth-provider"
import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Calendar, Clock, User, MapPin, X } from "lucide-react"

export default function CalendarPage() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [businesses, setBusinesses] = useState([])
  const [selectedBusiness, setSelectedBusiness] = useState("all")
  const [currentDate, setCurrentDate] = useState(new Date())
  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState(null)
  const [selectedDay, setSelectedDay] = useState(null)
  const [dayAppointments, setDayAppointments] = useState([])

  // Cargar datos del usuario
  useEffect(() => {
    const loadUserData = async () => {
      if (!user) return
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

  // Cargar negocios y citas en tiempo real
  useEffect(() => {
    if (!user) return
    
    let unsubscribe = null
    
    const loadData = async () => {
      setLoading(true)
      
      try {
        // Cargar negocios del usuario
        const businessQ = query(collection(db, "businesses"), where("ownerUid", "==", user.uid))
        const businessSnap = await getDocs(businessQ)
        const userBusinesses = businessSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
        setBusinesses(userBusinesses)
        
        if (userBusinesses.length === 0) {
          setAppointments([])
          setLoading(false)
          return
        }
        
        // Configurar listener en tiempo real para citas
        const businessIds = userBusinesses.map(b => b.id)
        const appointmentQ = query(collection(db, "appointments"), where("businessId", "in", businessIds))
        
        unsubscribe = onSnapshot(appointmentQ, (snapshot) => {
          const allAppointments = []
          snapshot.forEach((doc) => {
            const appointment = { id: doc.id, ...doc.data() }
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
          
          // Ordenar por fecha de inicio
          allAppointments.sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
          setAppointments(allAppointments)
          setLoading(false)
        })
        
      } catch (error) {
        console.error("Error loading data:", error)
        setLoading(false)
      }
    }
    
    loadData()
    
    return () => {
      if (unsubscribe) {
        unsubscribe()
      }
    }
  }, [user])

  // Filtrar citas por negocio seleccionado
  const filteredAppointments = selectedBusiness === "all" 
    ? appointments 
    : appointments.filter(apt => apt.businessId === selectedBusiness)

  // Obtener citas del mes actual
  const getAppointmentsForMonth = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    
    return filteredAppointments.filter(apt => {
      const aptDate = new Date(apt.startsAt)
      return aptDate.getFullYear() === year && aptDate.getMonth() === month
    })
  }

  // Obtener citas de un día específico
  const getAppointmentsForDay = (date) => {
    return filteredAppointments.filter(apt => {
      const aptDate = new Date(apt.startsAt)
      return aptDate.toDateString() === date.toDateString()
    })
  }

  // Generar días del mes
  const generateCalendarDays = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - firstDay.getDay())
    
    const days = []
    const current = new Date(startDate)
    
    for (let i = 0; i < 42; i++) {
      days.push(new Date(current))
      current.setDate(current.getDate() + 1)
    }
    
    return days
  }

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate)
    newDate.setMonth(newDate.getMonth() + direction)
    setCurrentDate(newDate)
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  const handleDayClick = (day) => {
    const dayAppointments = getAppointmentsForDay(day)
    setSelectedDay(day)
    setDayAppointments(dayAppointments)
  }

  const closeDayModal = () => {
    setSelectedDay(null)
    setDayAppointments([])
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'confirmed': return 'bg-green-100 text-green-800 border-green-200'
      case 'completed': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Pendiente'
      case 'confirmed': return 'Confirmada'
      case 'completed': return 'Completada'
      case 'cancelled': return 'Cancelada'
      default: return status
    }
  }

  // Verificar acceso premium
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="pt-20 px-4 max-w-4xl mx-auto flex-1 pb-20">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold mb-4">Acceso requerido</h1>
            <p className="text-muted-foreground mb-6">Necesitas iniciar sesión para acceder a esta página.</p>
            <Button asChild><a href="/login">Iniciar sesión</a></Button>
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
            <p className="text-muted-foreground mt-4">Cargando calendario...</p>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (userData && !userData.paid) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="pt-20 px-4 max-w-4xl mx-auto flex-1 pb-20">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold mb-4">Acceso Premium requerido</h1>
            <p className="text-muted-foreground mb-6">Esta funcionalidad es solo para dueños de negocios premium.</p>
            <Button asChild><a href="/pago">Actualizar a Premium ($3)</a></Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const calendarDays = generateCalendarDays()
  const monthAppointments = getAppointmentsForMonth()

  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-20 px-4 max-w-7xl mx-auto flex-1 pb-20">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Calendario Avanzado</h1>
            <Link href="/dashboard" className="text-sm text-primary underline">Volver al panel</Link>
          </div>

          {/* Controles */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button variant="outline" onClick={() => navigateMonth(-1)}>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <h2 className="text-xl font-semibold min-w-[200px] text-center">
                    {currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
                  </h2>
                  <Button variant="outline" onClick={() => navigateMonth(1)}>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" onClick={goToToday}>
                    Hoy
                  </Button>
                </div>
                
                <div className="flex items-center gap-4">
                  <Select value={selectedBusiness} onValueChange={setSelectedBusiness}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Filtrar por negocio" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos los negocios</SelectItem>
                      {businesses.map((business) => (
                        <SelectItem key={business.id} value={business.id}>
                          {business.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Calendario */}
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-7 gap-1 mb-4">
                {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
                  <div key={day} className="p-2 text-center font-medium text-muted-foreground">
                    {day}
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day, index) => {
                  const isCurrentMonth = day.getMonth() === currentDate.getMonth()
                  const isToday = day.toDateString() === new Date().toDateString()
                  const dayAppointments = getAppointmentsForDay(day)
                  
                  return (
                    <div
                      key={index}
                      className={`min-h-[120px] p-2 border rounded-lg cursor-pointer hover:bg-accent transition-colors ${
                        isCurrentMonth ? 'bg-background' : 'bg-muted/30'
                      } ${isToday ? 'ring-2 ring-primary' : ''}`}
                      onClick={() => handleDayClick(day)}
                    >
                      <div className={`text-sm font-medium mb-1 ${
                        isCurrentMonth ? 'text-foreground' : 'text-muted-foreground'
                      } ${isToday ? 'text-primary' : ''}`}>
                        {day.getDate()}
                      </div>
                      
                      <div className="space-y-1">
                        {dayAppointments.slice(0, 3).map((apt) => (
                          <div
                            key={apt.id}
                            className={`text-xs p-1 rounded border ${getStatusColor(apt.status)}`}
                            title={`${apt.client?.name} - ${apt.businessName} - ${new Date(apt.startsAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`}
                          >
                            <div className="font-medium truncate">{apt.client?.name}</div>
                            <div className="text-xs opacity-75">
                              {new Date(apt.startsAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        ))}
                        {dayAppointments.length > 3 && (
                          <div className="text-xs text-muted-foreground">
                            +{dayAppointments.length - 3} más
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Resumen del mes */}
          <div className="grid md:grid-cols-4 gap-4 mt-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <div>
                    <div className="text-2xl font-bold">{monthAppointments.length}</div>
                    <div className="text-sm text-muted-foreground">Total citas</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-green-600" />
                  <div>
                    <div className="text-2xl font-bold">
                      {monthAppointments.filter(apt => apt.status === 'confirmed').length}
                    </div>
                    <div className="text-sm text-muted-foreground">Confirmadas</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="text-2xl font-bold">
                      {new Set(monthAppointments.map(apt => apt.client?.name)).size}
                    </div>
                    <div className="text-sm text-muted-foreground">Clientes únicos</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-orange-600" />
                  <div>
                    <div className="text-2xl font-bold">{businesses.length}</div>
                    <div className="text-sm text-muted-foreground">Negocios activos</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Modal para mostrar citas del día */}
          {selectedDay && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <Card className="w-full max-w-2xl max-h-[80vh] overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>
                    Citas del {selectedDay.toLocaleDateString('es-ES', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </CardTitle>
                  <Button variant="ghost" size="sm" onClick={closeDayModal}>
                    <X className="w-4 h-4" />
                  </Button>
                </CardHeader>
                <CardContent className="overflow-y-auto">
                  {dayAppointments.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No hay citas para este día</p>
                  ) : (
                    <div className="space-y-4">
                      {dayAppointments.map((apt) => (
                        <div key={apt.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="font-semibold">{apt.client?.name}</h4>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(apt.status)}`}>
                                  {getStatusText(apt.status)}
                                </span>
                              </div>
                              <div className="space-y-1 text-sm text-muted-foreground">
                                <p><strong>Negocio:</strong> {apt.businessName}</p>
                                {apt.businessAddress && (
                                  <p><strong>Dirección:</strong> {apt.businessAddress}</p>
                                )}
                                {apt.serviceName && (
                                  <p><strong>Servicio:</strong> {apt.serviceName}
                                    {apt.serviceDuration && ` (${apt.serviceDuration} min)`}
                                    {apt.servicePrice && ` - $${apt.servicePrice.toLocaleString()}`}
                                  </p>
                                )}
                                <p><strong>Hora:</strong> {new Date(apt.startsAt).toLocaleTimeString('es-ES', { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })}</p>
                                {apt.client?.phone && (
                                  <p><strong>Teléfono:</strong> {apt.client.phone}</p>
                                )}
                                {apt.client?.email && (
                                  <p><strong>Email:</strong> {apt.client.email}</p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </main>
        <Footer />
      </div>
    </div>
  )
}
