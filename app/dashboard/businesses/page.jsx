"use client"

import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import Footer from "@/components/landing/footer"
import { db } from "@/lib/db"
import { collection, addDoc, query, where, getDocs, serverTimestamp, updateDoc, doc, getDoc, setDoc } from "firebase/firestore"
import { useAuth } from "@/lib/auth-provider"
import { useEffect, useState } from "react"
import { useDialog } from "@/components/dialog-provider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"

export default function BusinessesPage() {
  const { user } = useAuth()
  const { showSuccess, showError, showConfirm, showAlert } = useDialog()
  const [items, setItems] = useState([])
  const [paid, setPaid] = useState(false)
  const [editingServices, setEditingServices] = useState(null)
  const [editingName, setEditingName] = useState(null)
  const [editingAddress, setEditingAddress] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    if (!user) return
    setLoading(true)
    const q = query(collection(db, "businesses"), where("ownerUid", "==", user.uid))
    const snap = await getDocs(q)
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    setItems(data)
    setLoading(false)
  }

  useEffect(() => {
    const init = async () => {
      if (!user) return
      try {
        const u = await getDoc(doc(db, "users", user.uid))
        if (u.exists()) {
          setPaid(Boolean(u.data()?.paid))
        } else {
          // Crear documento de usuario si no existe
          await setDoc(doc(db, "users", user.uid), {
            role: "client",
            businesses: [],
            paid: false,
            createdAt: serverTimestamp(),
          })
          setPaid(false)
        }
        await load()
      } catch (error) {
        console.error("Error loading user data:", error)
        setPaid(false)
      }
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid])

  // Escuchar cambios en el estado de pago
  useEffect(() => {
    if (!user) return
    const checkPaidStatus = async () => {
      try {
        const u = await getDoc(doc(db, "users", user.uid))
        if (u.exists()) {
          setPaid(Boolean(u.data()?.paid))
        }
      } catch (error) {
        console.error("Error checking paid status:", error)
      }
    }
    
    // Verificar cada 2 segundos si el usuario está en la página
    const interval = setInterval(checkPaidStatus, 2000)
    return () => clearInterval(interval)
  }, [user?.uid])

  const generateUniqueCode = async () => {
    // Generar un PIN de 4 dígitos
    const pin = Math.floor(1000 + Math.random() * 9000).toString()
    
    // Verificar que no exista
    const q = query(collection(db, "businesses"), where("code", "==", pin))
    const snap = await getDocs(q)
    
    if (snap.empty) {
      return pin
    } else {
      // Si existe, generar otro
      return generateUniqueCode()
    }
  }

  const generateCodeForBusiness = async (businessId) => {
    showConfirm(
      "El PIN se generará UNA SOLA VEZ y no se podrá cambiar. ¿Continuar?",
      "Generar PIN permanente",
      async () => {
        await generateCode(businessId)
      }
    )
  }

  const generateCode = async (businessId) => {
    
    try {
      const code = await generateUniqueCode()
      await updateDoc(doc(db, "businesses", businessId), {
        code: code
      })
      showSuccess(`PIN generado: ${code}\n\nEste PIN es PERMANENTE para tu negocio.\nCompártelo con tus clientes para que puedan reservar.`)
      await load() // Recargar la lista
    } catch (error) {
      console.error("Error generating code:", error)
      showError("Error al generar el PIN")
    }
  }

  const handleUpdateName = async (businessId, newName) => {
    if (!newName.trim()) {
      showAlert("El nombre no puede estar vacío", "Campo requerido", "warning")
      return
    }
    
    try {
      console.log("Actualizando negocio:", businessId, "con nombre:", newName.trim())
      await updateDoc(doc(db, "businesses", businessId), {
        name: newName.trim()
      })
      console.log("✅ Nombre actualizado en la base de datos")
      showSuccess("Nombre actualizado correctamente")
      setEditingName(null)
      await load()
    } catch (error) {
      console.error("❌ Error updating name:", error)
      showError("Error al actualizar el nombre")
    }
  }

  const handleUpdateAddress = async (businessId, newAddress) => {
    if (!newAddress.trim()) {
      showAlert("La dirección no puede estar vacía", "Campo requerido", "warning")
      return
    }
    
    try {
      console.log("Actualizando negocio:", businessId, "con dirección:", newAddress.trim())
      await updateDoc(doc(db, "businesses", businessId), {
        address: newAddress.trim()
      })
      console.log("✅ Dirección actualizada en la base de datos")
      showSuccess("Dirección actualizada correctamente")
      setEditingAddress(null)
      await load()
    } catch (error) {
      console.error("❌ Error updating address:", error)
      showError("Error al actualizar la dirección")
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const name = form.name.value.trim()
    const address = form.address.value.trim()
    if (!name || !address) return
    
    // Generar código único
    const code = await generateUniqueCode()
    
    await addDoc(collection(db, "businesses"), {
      ownerUid: user.uid,
      name,
      address,
      code, // Código único para que los clientes accedan
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      services: [],
      createdAt: serverTimestamp(),
    })
    form.reset()
    await load()
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="fixed inset-0 z-0">
        <Squares direction="diagonal" speed={0.3} squareSize={56} borderColor="rgba(112,74,240,0.06)" hoverFillColor="rgba(112,74,240,0.03)" />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="pt-20 px-4 max-w-5xl mx-auto flex-1 pb-20">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Mis negocios</h1>
            <Link href="/dashboard" className="text-sm text-primary underline">Volver al panel</Link>
          </div>

          {/* Información sobre PINs */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <div className="text-2xl">🔒</div>
                <div>
                  <h3 className="font-medium mb-2">Sistema de PINs</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Cada negocio recibe un PIN único de 4 dígitos que tus clientes usan para reservar.
                  </p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• El PIN se genera automáticamente al crear el negocio</li>
                    <li>• Es PERMANENTE y no se puede cambiar</li>
                    <li>• Compártelo con tus clientes para que puedan reservar</li>
                    <li>• <strong>Link directo:</strong> agendat.vercel.app/b/{'{PIN}'}</li>
                    <li>• <strong>O manual:</strong> agendat.vercel.app/reservar + PIN</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Crear negocio</CardTitle>
            </CardHeader>
            <CardContent>
              {!paid && (
                <div className="mb-4 text-sm text-muted-foreground">
                  Debes pagar $3 para crear negocios. <Link className="text-primary underline" href="/pago">Ir a pagar</Link>
                </div>
              )}
              <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Nombre del negocio</label>
                  <Input name="name" placeholder="Barbería Andrés" className="mt-1" required />
                </div>
                <div>
                  <label className="text-sm font-medium">Dirección</label>
                  <Input name="address" placeholder="Calle 123 #45-67, Bogotá" className="mt-1" required />
                </div>
                <div className="md:col-span-2 flex items-end">
                  <Button type="submit" className="w-full" disabled={!paid}>Crear negocio</Button>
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
                <p className="text-muted-foreground">No tienes negocios creados.</p>
              ) : (
                <div className="space-y-4">
                  {items.map((b) => (
                    <div key={b.id} className="border rounded-lg p-4 bg-card">
                      {/* Header con nombre y botón editar */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          {editingName?.id === b.id ? (
                            <EditNameForm 
                              business={b} 
                              onSave={handleUpdateName} 
                              onCancel={() => setEditingName(null)} 
                            />
                          ) : (
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-lg text-foreground">{b.name}</h3>
                              <button 
                                onClick={() => setEditingName(b)}
                                className="text-xs text-muted-foreground hover:text-primary underline"
                              >
                                Editar
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Dirección */}
                      <div className="mb-3">
                        {editingAddress?.id === b.id ? (
                          <EditAddressForm 
                            business={b} 
                            onSave={handleUpdateAddress} 
                            onCancel={() => setEditingAddress(null)} 
                          />
                        ) : (
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm text-muted-foreground">
                              📍 {b.address || "Sin dirección"}
                            </p>
                            <button 
                              onClick={() => setEditingAddress(b)}
                              className="text-xs text-muted-foreground hover:text-primary underline"
                            >
                              Editar
                            </button>
                          </div>
                        )}
                      </div>

                      {/* PIN Section */}
                      <div className="mb-4">
                        {b.code ? (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="inline-flex items-center gap-1 text-sm bg-primary/10 text-primary px-3 py-2 rounded-lg border border-primary/20 font-medium">
                                🔒 PIN: {b.code}
                              </span>
                              <span className="text-xs text-muted-foreground">(Permanente)</span>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-muted/50 border border-border rounded-lg p-3">
                            <span className="text-sm text-muted-foreground">
                              Sin PIN - <button onClick={() => generateCodeForBusiness(b.id)} className="underline font-medium text-primary hover:text-primary/80">Generar PIN</button>
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col sm:flex-row gap-2">
                        <button 
                          onClick={() => setEditingServices(b)} 
                          className="flex-1 px-4 py-2 text-sm bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                        >
                          ⚙️ Servicios
                        </button>
                        <Link 
                          href={`/b/${b.code}`} 
                          className="flex-1 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-center"
                        >
                          👁️ Ver público
                        </Link>
                        {b.code && (
                          <button 
                            onClick={() => {
                              const message = `Reserva en ${b.name}!\n\n🔗 Link directo: agendat.vercel.app/b/${b.code}\n\nO ve a: agendat.vercel.app/reservar\nIngresa el PIN: ${b.code}`
                              navigator.clipboard.writeText(message)
                              showSuccess('Mensaje copiado al portapapeles!')
                            }}
                            className="flex-1 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                          >
                            📋 Copiar mensaje
                          </button>
                        )}
                      </div>

                      {/* Service Editor */}
                      {editingServices?.id === b.id && (
                        <div className="mt-4 border rounded-lg p-4 bg-muted/30">
                          <ServiceEditor business={b} onClose={() => setEditingServices(null)} onSaved={load} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    </div>
  )
}

function ServiceEditor({ business, onClose, onSaved }) {
  const [services, setServices] = useState(business.services || [])
  const [schedule, setSchedule] = useState(business.schedule || {})

  const addService = () => {
    setServices((s) => [...s, { id: crypto.randomUUID(), name: "", durationMinutes: 30, price: 0 }])
  }

  const updateSchedule = (day, field, value) => {
    const newSchedule = { ...schedule }
    if (!newSchedule[day]) newSchedule[day] = { enabled: false, startTime: "09:00", endTime: "18:00" }
    newSchedule[day][field] = value
    setSchedule(newSchedule)
  }
  const update = (idx, key, val) => {
    const copy = services.slice()
    copy[idx] = { ...copy[idx], [key]: val }
    setServices(copy)
  }
  const removeAt = (idx) => {
    const copy = services.slice()
    copy.splice(idx, 1)
    setServices(copy)
  }
  const save = async () => {
    await updateDoc(doc(db, "businesses", business.id), { services, schedule })
    onSaved?.()
    onClose?.()
  }

  const days = [
    { key: 'monday', label: 'Lunes' },
    { key: 'tuesday', label: 'Martes' },
    { key: 'wednesday', label: 'Miércoles' },
    { key: 'thursday', label: 'Jueves' },
    { key: 'friday', label: 'Viernes' },
    { key: 'saturday', label: 'Sábado' },
    { key: 'sunday', label: 'Domingo' }
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="font-medium">Configuración del negocio</div>
        <div className="flex gap-2">
          <Button size="sm" onClick={save}>Guardar</Button>
          <Button size="sm" variant="ghost" onClick={onClose}>Cerrar</Button>
        </div>
      </div>

      {/* Horarios por día */}
      <div className="mb-6">
        <h4 className="font-medium mb-3">Horarios de atención</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {days.map((day) => (
            <div key={day.key} className="flex items-center gap-2 p-2 border rounded">
              <input
                type="checkbox"
                checked={schedule[day.key]?.enabled || false}
                onChange={(e) => updateSchedule(day.key, 'enabled', e.target.checked)}
                className="rounded"
              />
              <span className="w-20 text-sm">{day.label}</span>
              {schedule[day.key]?.enabled && (
                <>
                  <input
                    type="time"
                    value={schedule[day.key]?.startTime || "09:00"}
                    onChange={(e) => updateSchedule(day.key, 'startTime', e.target.value)}
                    className="text-sm border rounded px-2 py-1"
                  />
                  <span className="text-sm">-</span>
                  <input
                    type="time"
                    value={schedule[day.key]?.endTime || "18:00"}
                    onChange={(e) => updateSchedule(day.key, 'endTime', e.target.value)}
                    className="text-sm border rounded px-2 py-1"
                  />
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Servicios */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="font-medium">Servicios</div>
          <Button size="sm" variant="outline" onClick={addService}>Añadir servicio</Button>
        </div>
      {services.length === 0 ? (
        <p className="text-sm text-muted-foreground">Sin servicios. Agrega uno.</p>
      ) : (
        <div className="space-y-3">
          {services.map((s, i) => (
            <div key={s.id} className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <Input value={s.name} onChange={(e) => update(i, "name", e.target.value)} placeholder="Nombre" />
              <Input type="number" min="5" step="5" value={s.durationMinutes}
                     onChange={(e) => update(i, "durationMinutes", Number(e.target.value))}
                     placeholder="Duración (min)" />
              <Input type="number" min="0" step="1000" value={s.price || 0}
                     onChange={(e) => update(i, "price", Number(e.target.value))}
                     placeholder="Precio ($)" />
              <Button variant="destructive" onClick={() => removeAt(i)}>Eliminar</Button>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  )
}

// Componente para editar el nombre del negocio
function EditNameForm({ business, onSave, onCancel }) {
  const [name, setName] = useState(business.name)

  const handleSave = () => {
    if (name.trim()) {
      onSave(business.id, name)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSave()
    } else if (e.key === 'Escape') {
      onCancel()
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Input 
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={handleKeyDown}
        className="text-sm font-medium"
        autoFocus
      />
      <Button size="sm" onClick={handleSave}>
        ✓
      </Button>
      <Button size="sm" variant="outline" onClick={onCancel}>
        ✕
      </Button>
    </div>
  )
}

// Componente para editar la dirección del negocio
function EditAddressForm({ business, onSave, onCancel }) {
  const [address, setAddress] = useState(business.address || "")

  const handleSave = () => {
    if (address.trim()) {
      onSave(business.id, address)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSave()
    } else if (e.key === 'Escape') {
      onCancel()
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Input 
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        onKeyDown={handleKeyDown}
        className="text-sm"
        placeholder="Calle 123 #45-67, Bogotá"
        autoFocus
      />
      <Button size="sm" onClick={handleSave}>
        ✓
      </Button>
      <Button size="sm" variant="outline" onClick={onCancel}>
        ✕
      </Button>
    </div>
  )
}


