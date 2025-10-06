"use client"

import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Calendar, Moon, Sun, LogOut, Settings, User } from "lucide-react"
import { useTheme } from "next-themes"
import { useAuth } from "@/lib/auth-provider"
import { useState, useRef, useEffect } from "react"
import { db } from "@/lib/db"
import { doc, getDoc } from "firebase/firestore"

export default function Navbar() {
  const { theme, setTheme } = useTheme()
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const [userData, setUserData] = useState(null)
  const menuRef = useRef(null)

  // Cargar datos del usuario para mostrar roles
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
    const onClick = (e) => {
      if (!menuRef.current) return
      if (!menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [])
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b bg-background/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Image 
              src="/agenda-pymes-logo.png" 
              alt="AgendaPyme Logo" 
              width={32} 
              height={32}
              className="w-8 h-8"
            />
            <span className="font-bold text-xl">AgendaPyme</span>
          </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link href="/reservar" className="text-sm font-medium hover:text-primary transition-colors">
            Reservar Cita
          </Link>
          <Link href="#demo" className="text-sm font-medium hover:text-primary transition-colors">
            Demo
          </Link>
          <Link href="/precios" className="text-sm font-medium hover:text-primary transition-colors">
            Precios
          </Link>
          <Link href="/contacto" className="text-sm font-medium hover:text-primary transition-colors">
            Contacto
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <button
            aria-label="Toggle theme"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md border bg-background hover:bg-accent transition-colors"
          >
            <Sun className="w-4 h-4 hidden dark:block" />
            <Moon className="w-4 h-4 block dark:hidden" />
          </button>
          {!user && (
            <>
              <Button asChild variant="ghost">
                <Link href="/login">Iniciar sesión</Link>
              </Button>
              <Button asChild>
                <Link href="/registro">Probar gratis</Link>
              </Button>
            </>
          )}
          {user && (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setOpen((v) => !v)}
                className="inline-flex items-center gap-2 px-3 h-9 rounded-md border bg-background hover:bg-accent transition-colors"
              >
                <User className="w-4 h-4" />
                <span className="text-sm font-medium max-w-[140px] truncate">{user.email || "Usuario"}</span>
              </button>
              {open && (
                <div className="absolute right-0 mt-2 w-64 rounded-md border bg-card shadow-md overflow-hidden">
                  <div className="p-3 text-xs text-muted-foreground">
                    {userData?.paid ? "Cuenta Premium" : "Cuenta Cliente"}
                  </div>
                  
                  {/* Opciones para clientes */}
                  <Link href="/reservar" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent">
                    <Calendar className="w-4 h-4" />
                    Reservar Cita
                  </Link>
                  
                  {/* Opciones para dueños de negocio */}
                  {userData?.paid && (
                    <>
                      <div className="border-t my-1"></div>
                      <div className="p-3 text-xs text-muted-foreground">Administración</div>
                      <Link href="/dashboard" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent">
                        <Calendar className="w-4 h-4" />
                        Mis Negocios
                      </Link>
                      <Link href="/dashboard/appointments" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent">
                        <Calendar className="w-4 h-4" />
                        Mis Citas
                      </Link>
                    </>
                  )}
                  
                  {/* Opciones generales */}
                  <div className="border-t my-1"></div>
                  <Link href="/settings" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent">
                    <Settings className="w-4 h-4" />
                    Configuración
                  </Link>
                  
                  {/* Botón para convertirse en dueño */}
                  {!userData?.paid && (
                    <Link href="/pago" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent text-primary">
                      <Calendar className="w-4 h-4" />
                      Crear Negocio ($2)
                    </Link>
                  )}
                  
                  <button onClick={async () => { 
                    await signOut(); 
                    setOpen(false);
                    window.location.href = "/";
                  }} className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent">
                    <LogOut className="w-4 h-4" />
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}


