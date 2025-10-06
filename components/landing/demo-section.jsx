"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Play } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function DemoSection() {
  return (
    <section id="demo" className="py-20 px-4 bg-muted/30">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold text-center mb-6 text-balance">Mira cómo funciona</h2>
        <p className="text-xl text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
          En menos de 2 minutos, descubre lo fácil que es gestionar tus reservas
        </p>

        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="relative aspect-video bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <Button size="lg" className="rounded-full w-20 h-20">
                <Play className="w-8 h-8 ml-1" />
              </Button>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mt-32">Demo interactivo próximamente</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}


