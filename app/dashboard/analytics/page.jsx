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
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Calendar, 
  Clock, 
  DollarSign,
  Target,
  Activity,
  PieChart,
  Download
} from "lucide-react"

export default function AnalyticsPage() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [businesses, setBusinesses] = useState([])
  const [selectedBusiness, setSelectedBusiness] = useState("all")
  const [selectedPeriod, setSelectedPeriod] = useState("30")
  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState(null)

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

  // Cargar datos en tiempo real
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

  // Filtrar datos por período y negocio
  const getFilteredData = () => {
    const days = parseInt(selectedPeriod)
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - days)
    
    let filtered = appointments.filter(apt => new Date(apt.startsAt) >= cutoffDate)
    
    if (selectedBusiness !== "all") {
      filtered = filtered.filter(apt => apt.businessId === selectedBusiness)
    }
    
    return filtered
  }

  const filteredAppointments = getFilteredData()

  // Calcular métricas
  const calculateMetrics = () => {
    const totalAppointments = filteredAppointments.length
    const confirmedAppointments = filteredAppointments.filter(apt => apt.status === 'confirmed').length
    const completedAppointments = filteredAppointments.filter(apt => apt.status === 'completed').length
    const cancelledAppointments = filteredAppointments.filter(apt => apt.status === 'cancelled').length
    const pendingAppointments = filteredAppointments.filter(apt => apt.status === 'pending').length
    
    const uniqueClients = new Set(filteredAppointments.map(apt => apt.client?.name)).size
    
    const totalRevenue = filteredAppointments
      .filter(apt => apt.status === 'completed')
      .reduce((sum, apt) => {
        const business = businesses.find(b => b.id === apt.businessId)
        const service = business?.services?.find(s => s.id === apt.serviceId)
        return sum + (service?.price || 0)
      }, 0)
    
    const averageAppointmentsPerDay = totalAppointments / parseInt(selectedPeriod)
    const completionRate = totalAppointments > 0 ? (completedAppointments / totalAppointments) * 100 : 0
    const cancellationRate = totalAppointments > 0 ? (cancelledAppointments / totalAppointments) * 100 : 0
    
    return {
      totalAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
      pendingAppointments,
      uniqueClients,
      totalRevenue,
      averageAppointmentsPerDay,
      completionRate,
      cancellationRate
    }
  }

  const metrics = calculateMetrics()

  // Obtener datos por día para gráfico
  const getDailyData = () => {
    const days = parseInt(selectedPeriod)
    const dailyData = []
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      date.setHours(0, 0, 0, 0)
      
      const dayAppointments = filteredAppointments.filter(apt => {
        const aptDate = new Date(apt.startsAt)
        aptDate.setHours(0, 0, 0, 0)
        return aptDate.getTime() === date.getTime()
      })
      
      dailyData.push({
        date: date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' }),
        appointments: dayAppointments.length,
        completed: dayAppointments.filter(apt => apt.status === 'completed').length,
        revenue: dayAppointments
          .filter(apt => apt.status === 'completed')
          .reduce((sum, apt) => {
            const business = businesses.find(b => b.id === apt.businessId)
            const service = business?.services?.find(s => s.id === apt.serviceId)
            return sum + (service?.price || 0)
          }, 0)
      })
    }
    
    return dailyData
  }

  const dailyData = getDailyData()

  // Obtener datos por servicio
  const getServiceData = () => {
    const serviceStats = {}
    
    filteredAppointments.forEach(apt => {
      const business = businesses.find(b => b.id === apt.businessId)
      const service = business?.services?.find(s => s.id === apt.serviceId)
      
      if (service) {
        const serviceName = service.name
        if (!serviceStats[serviceName]) {
          serviceStats[serviceName] = {
            name: serviceName,
            count: 0,
            revenue: 0,
            price: service.price || 0
          }
        }
        serviceStats[serviceName].count++
        if (apt.status === 'completed') {
          serviceStats[serviceName].revenue += service.price || 0
        }
      }
    })
    
    return Object.values(serviceStats).sort((a, b) => b.count - a.count)
  }

  const serviceData = getServiceData()

  // Función para exportar datos
  const exportData = () => {
    const csvContent = [
      ['Fecha', 'Cliente', 'Negocio', 'Servicio', 'Estado', 'Ingresos'],
      ...filteredAppointments.map(apt => {
        const business = businesses.find(b => b.id === apt.businessId)
        const service = business?.services?.find(s => s.id === apt.serviceId)
        const revenue = apt.status === 'completed' ? (service?.price || 0) : 0
        
        return [
          new Date(apt.startsAt).toLocaleDateString('es-ES'),
          apt.client?.name || '',
          apt.businessName || '',
          service?.name || '',
          apt.status,
          revenue
        ]
      })
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `reporte-agenda-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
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
            <p className="text-muted-foreground mt-4">Cargando métricas...</p>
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

  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-20 px-4 max-w-7xl mx-auto flex-1 pb-20">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Métricas y Reportes</h1>
            <div className="flex gap-2">
              <Button variant="outline" onClick={exportData}>
                <Download className="w-4 h-4 mr-2" />
                Exportar CSV
              </Button>
              <Link href="/dashboard" className="text-sm text-primary underline">Volver al panel</Link>
            </div>
          </div>

          {/* Controles */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-4">
                  <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">Últimos 7 días</SelectItem>
                      <SelectItem value="30">Últimos 30 días</SelectItem>
                      <SelectItem value="90">Últimos 90 días</SelectItem>
                    </SelectContent>
                  </Select>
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

          {/* Métricas principales */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Calendar className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{metrics.totalAppointments}</div>
                    <div className="text-sm text-muted-foreground">Total citas</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Target className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{metrics.completionRate.toFixed(1)}%</div>
                    <div className="text-sm text-muted-foreground">Tasa de completado</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{metrics.uniqueClients}</div>
                    <div className="text-sm text-muted-foreground">Clientes únicos</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <DollarSign className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">${metrics.totalRevenue.toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">Ingresos totales</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Gráficos y análisis */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Actividad diaria */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Actividad Diaria
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dailyData.slice(-7).map((day, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="text-sm font-medium">{day.date}</div>
                      <div className="flex items-center gap-4">
                        <div className="text-sm text-muted-foreground">
                          {day.appointments} citas
                        </div>
                        <div className="text-sm text-green-600 font-medium">
                          ${day.revenue.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Servicios más populares */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="w-5 h-5" />
                  Servicios Más Populares
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {serviceData.slice(0, 5).map((service, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="text-sm font-medium">{service.name}</div>
                      <div className="flex items-center gap-4">
                        <div className="text-sm text-muted-foreground">
                          {service.count} citas
                        </div>
                        <div className="text-sm text-green-600 font-medium">
                          ${service.revenue.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Estadísticas detalladas */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Rendimiento
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Promedio diario:</span>
                    <span className="text-sm font-medium">{metrics.averageAppointmentsPerDay.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Tasa de cancelación:</span>
                    <span className="text-sm font-medium text-red-600">{metrics.cancellationRate.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Citas completadas:</span>
                    <span className="text-sm font-medium text-green-600">{metrics.completedAppointments}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Estados de Citas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Pendientes:</span>
                    <span className="text-sm font-medium text-yellow-600">{metrics.pendingAppointments}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Confirmadas:</span>
                    <span className="text-sm font-medium text-blue-600">{metrics.confirmedAppointments}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Canceladas:</span>
                    <span className="text-sm font-medium text-red-600">{metrics.cancelledAppointments}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Resumen
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Período:</span>
                    <span className="text-sm font-medium">{selectedPeriod} días</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Negocio:</span>
                    <span className="text-sm font-medium">
                      {selectedBusiness === "all" ? "Todos" : businesses.find(b => b.id === selectedBusiness)?.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Ingreso promedio:</span>
                    <span className="text-sm font-medium">
                      ${metrics.completedAppointments > 0 ? (metrics.totalRevenue / metrics.completedAppointments).toFixed(0) : 0}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}
