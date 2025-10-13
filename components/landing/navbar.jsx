"use client"

import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Calendar, Moon, Sun, LogOut, Settings, User, Menu, X } from "lucide-react"
import { useTheme } from "next-themes"
import { useAuth } from "@/lib/auth-provider"
import { useState, useRef, useEffect } from "react"
import { db } from "@/lib/db"
import { doc, getDoc } from "firebase/firestore"

export default function Navbar() {
  const { theme, setTheme } = useTheme()
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userData, setUserData] = useState(null)
  const menuRef = useRef(null)
  const mobileMenuRef = useRef(null)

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

  useEffect(() => {
    const onClick = (e) => {
      if (!mobileMenuRef.current) return
      if (!mobileMenuRef.current.contains(e.target)) setMobileMenuOpen(false)
    }
    if (mobileMenuOpen) {
      document.addEventListener("click", onClick)
    }
    return () => document.removeEventListener("click", onClick)
  }, [mobileMenuOpen])

  const closeMobileMenu = () => {
    setMobileMenuOpen(false)
  }



  return (
    <>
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
            <span className="font-bold text-xl">Agenda-T</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-6">
            <Link href="/reservar" className="text-sm font-medium hover:text-primary transition-colors">
              Reservar Cita
            </Link>
            {user && (
              <Link href="/mis-citas" className="text-sm font-medium hover:text-primary transition-colors">
                Mis Citas
              </Link>
            )}
            <Link href="/precios" className="text-sm font-medium hover:text-primary transition-colors">
              Precios
            </Link>
            <Link href="/contacto" className="text-sm font-medium hover:text-primary transition-colors">
              Contacto
            </Link>
            {user && (
              <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
                Dashboard
              </Link>
            )}
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-3">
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
                    <Link href="/mis-citas" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent">
                      <Calendar className="w-4 h-4" />
                      Mis Citas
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
                          Administrar Citas
                      </Link>
                    </>
                  )}
                  
                  {/* Opciones generales */}
                  <div className="border-t my-1"></div>
                  
                  {/* Botón para convertirse en dueño */}
                  {!userData?.paid && (
                    <Link href="/pago" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent text-primary">
                      <Calendar className="w-4 h-4" />
                      Crear Negocio ($3)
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

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-2">
            <button
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border bg-background hover:bg-accent transition-colors"
            >
              <Sun className="w-4 h-4 hidden dark:block" />
              <Moon className="w-4 h-4 block dark:hidden" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border bg-background hover:bg-accent transition-colors"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
      </div>
    </nav>

      {/* Mobile Menu - Professional */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          onClick={closeMobileMenu}
        >
          <div 
            ref={mobileMenuRef}
            className="fixed top-16 left-0 right-0 bg-background border-b shadow-lg z-50 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* User info */}
            {user && (
              <div className="mb-4 p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{user.email}</p>
                    <p className="text-xs text-muted-foreground">
                      {userData?.paid ? "Cuenta Premium" : "Cuenta Cliente"}
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Navigation Links */}
            <div className="space-y-2">
              <Link 
                href="/reservar" 
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors text-foreground"
                onClick={closeMobileMenu}
              >
                <Calendar className="w-5 h-5" />
                <span className="font-medium">Reservar Cita</span>
              </Link>
            
              {user && (
                <Link 
                  href="/mis-citas" 
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors text-foreground"
                  onClick={closeMobileMenu}
                >
                  <Calendar className="w-5 h-5" />
                  <span className="font-medium">Mis Citas</span>
                </Link>
              )}
              
              <Link 
                href="/precios" 
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors text-foreground"
                onClick={closeMobileMenu}
              >
                <Calendar className="w-5 h-5" />
                <span className="font-medium">Precios</span>
              </Link>
              
              <Link 
                href="/contacto" 
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors text-foreground"
                onClick={closeMobileMenu}
              >
                <Calendar className="w-5 h-5" />
                <span className="font-medium">Contacto</span>
              </Link>

              {user && (
                <Link 
                  href="/dashboard" 
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors text-foreground"
                  onClick={closeMobileMenu}
                >
                  <Calendar className="w-5 h-5" />
                  <span className="font-medium">Dashboard</span>
                </Link>
              )}
            </div>

            {/* Premium user options */}
            {user && userData?.paid && (
              <>
                <div className="border-t my-4"></div>
                <div className="px-4 py-2 text-xs text-muted-foreground font-medium">Administración</div>
                <Link 
                  href="/dashboard" 
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors text-foreground"
                  onClick={closeMobileMenu}
                >
                  <Calendar className="w-5 h-5" />
                  <span className="font-medium">Mis Negocios</span>
                </Link>
                <Link 
                  href="/dashboard/appointments" 
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors text-foreground"
                  onClick={closeMobileMenu}
                >
                  <Calendar className="w-5 h-5" />
                  <span className="font-medium">Administrar Citas</span>
                </Link>
              </>
            )}

            {/* Upgrade option */}
            {user && !userData?.paid && (
              <>
                <div className="border-t my-4"></div>
                <Link 
                  href="/pago" 
                  className="flex items-center gap-3 px-4 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  onClick={closeMobileMenu}
                >
                  <Calendar className="w-5 h-5" />
                  <span className="font-medium">Crear Negocio ($3)</span>
                </Link>
              </>
            )}

            {/* Auth buttons */}
            {!user && (
              <>
                <div className="border-t my-4"></div>
                <div className="space-y-2">
                  <Button asChild variant="ghost" className="w-full justify-start">
                    <Link href="/login" onClick={closeMobileMenu}>
                      Iniciar sesión
                    </Link>
                  </Button>
                  <Button asChild className="w-full justify-start">
                    <Link href="/registro" onClick={closeMobileMenu}>
                      Probar gratis
                    </Link>
                  </Button>
                </div>
              </>
            )}

            {/* Logout */}
            {user && (
              <>
                <div className="border-t my-4"></div>
                <button 
                  onClick={async () => { 
                    await signOut(); 
                    closeMobileMenu();
                    window.location.href = "/";
                  }} 
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors text-foreground"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Cerrar sesión</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}