"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Play, VolumeX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useRef } from "react"

export default function DemoSection() {
  const [hasStarted, setHasStarted] = useState(false)
  const videoRef = useRef(null)

  const startVideo = () => {
    if (videoRef.current && !hasStarted) {
      videoRef.current.play()
      setHasStarted(true)
    }
  }

  return (
    <section id="demo" className="py-20 px-4 bg-muted/30">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold text-center mb-6 text-balance">Mira cómo funciona</h2>
        <p className="text-xl text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
          En menos de 2 minutos, descubre lo fácil que es gestionar tus reservas
        </p>

        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* Lista de funcionalidades */}
          <div className="space-y-4">
            <h3 className="text-2xl font-semibold mb-6">Lo que verás en el demo:</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-lg">Crear un negocio</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-lg">Configurar servicios</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-lg">Hacer una reserva como cliente</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-lg">Gestionar citas desde el dashboard</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-lg">Mostrar métricas y calendario</span>
              </div>
            </div>
          </div>

          {/* Video */}
          <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="relative aspect-video bg-black max-h-[60vh] md:max-h-[50vh]">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                poster="/demo-agenda-t-poster.jpg"
                muted
                loop
                controls={false}
                disablePictureInPicture
                controlsList="nodownload nofullscreen noremoteplayback"
              >
                <source src="/demo-agenda-t.mp4" type="video/mp4" />
                Tu navegador no soporta videos HTML5.
              </video>
              
              {/* Overlay de controles - solo visible antes de empezar */}
              {!hasStarted && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Button 
                    size="lg" 
                    className="rounded-full w-20 h-20 bg-black/50 hover:bg-black/70 border-2 border-white/20"
                    onClick={startVideo}
                  >
                    <Play className="w-8 h-8 ml-1 text-white" />
                  </Button>
                </div>
              )}

              {/* Mensaje sutil sobre el video */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <div className="flex items-center gap-2 bg-black/50 px-3 py-1 rounded-full">
                  <VolumeX className="w-4 h-4 text-white" />
                  <span className="text-xs text-white">Video sin audio - Solo demostrativo</span>
                </div>
                <div className="text-xs text-white/70 bg-black/30 px-2 py-1 rounded">
                  {hasStarted ? "Reproduciendo en bucle..." : "Haz clic para reproducir"}
                </div>
              </div>
            </div>
          </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}


