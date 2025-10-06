import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Star } from "lucide-react"

const testimonials = [
  {
    name: "María González",
    business: "Peluquería Estilo",
    content:
      "Desde que uso AgendaPyme, mis clientes ya no olvidan sus citas. Los recordatorios automáticos son un salvavidas.",
    rating: 5,
    initials: "MG",
  },
  {
    name: "Carlos Ramírez",
    business: "Taller Mecánico CR",
    content:
      "Antes perdía horas organizando citas por WhatsApp. Ahora todo está en un solo lugar y puedo ver mis métricas.",
    rating: 5,
    initials: "CR",
  },
  {
    name: "Ana Martínez",
    business: "Consultorio Dental",
    content:
      "La mejor inversión para mi consultorio. Mis pacientes pueden agendar online y yo me enfoco en atenderlos.",
    rating: 5,
    initials: "AM",
  },
]

export default function TestimonialsSection() {
  return (
    <section className="py-20 px-4 bg-muted/30">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold text-center mb-6 text-balance">Lo que dicen nuestros clientes</h2>
        <p className="text-xl text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
          Más de 500 negocios confían en AgendaPyme
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.name}>
              <CardContent className="p-6">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-foreground mb-6 leading-relaxed">"{testimonial.content}"</p>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {testimonial.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-foreground">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.business}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}


