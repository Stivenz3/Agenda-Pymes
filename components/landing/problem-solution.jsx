import { Card, CardContent } from "@/components/ui/card"
import { XCircle, CheckCircle2 } from "lucide-react"

export default function ProblemSolution() {
  return (
    <section className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 text-balance">El problema que resolvemos</h2>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Problem */}
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <XCircle className="w-8 h-8 text-destructive" />
                <h3 className="text-2xl font-bold text-foreground">Sin AgendaPyme</h3>
              </div>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="text-destructive mt-1">•</span>
                  <span className="text-muted-foreground">Clientes olvidan sus citas y no se presentan</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-destructive mt-1">•</span>
                  <span className="text-muted-foreground">Pierdes tiempo llamando para recordar</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-destructive mt-1">•</span>
                  <span className="text-muted-foreground">Agenda desorganizada en papel o WhatsApp</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-destructive mt-1">•</span>
                  <span className="text-muted-foreground">No sabes cuántos clientes atiendes realmente</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-destructive mt-1">•</span>
                  <span className="text-muted-foreground">Doble reserva del mismo horario</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Solution */}
          <Card className="border-primary/50 bg-primary/5">
            <CardContent className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <CheckCircle2 className="w-8 h-8 text-primary" />
                <h3 className="text-2xl font-bold text-foreground">Con AgendaPyme</h3>
              </div>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <span className="text-foreground">Recordatorios automáticos por WhatsApp o SMS</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <span className="text-foreground">Ahorra horas cada semana en gestión</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <span className="text-foreground">Calendario digital siempre actualizado</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <span className="text-foreground">Métricas y estadísticas de tu negocio</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <span className="text-foreground">Control total de horarios disponibles</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}


