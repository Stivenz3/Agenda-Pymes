import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const faqs = [
  {
    question: "¿Necesito instalar algo?",
    answer:
      "No, Agenda-T funciona 100% en la nube. Solo necesitas un navegador web para acceder desde cualquier dispositivo.",
  },
  {
    question: "¿Cómo funcionan los recordatorios automáticos?",
    answer:
      "La funcion esta en fase BETA pero si podras realizar recordatorios por WhatsApp o SMS que se envían automáticamente 24 horas o 1 hora antes de cada cita. Tú eliges el mensaje y el horario.",
  },
  {
    question: "¿Mis clientes necesitan crear una cuenta?",
    answer: "Si, deben crear una cuenta para poder agendar citas directamente desde tu enlace público o tu PIN. No se requiere confirmar el email.",
  },
  {
    question: "¿Qué métodos de pago aceptan?",
    answer:
      "Aceptamos tarjetas de crédito y débito a través de Epayco. Para el plan Acceso total solo se acepta pago único.",
  },
  {
    question: "¿Ofrecen soporte en español?",
    answer: "Sí, todo nuestro soporte está en español y estamos disponibles por email, chat y teléfono según tu plan.",
  },
  {
    question: "¿Qué es un PIN?",
    answer: "Un PIN es un código de acceso que se genera para cada negocio. Es necesario para agendar citas desde el enlace público o el formulario de agendamiento.",
  },
  
]

export default function FAQSection() {
  return (
    <section className="py-20 px-4">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold text-center mb-6 text-balance">Preguntas frecuentes</h2>
        <p className="text-xl text-muted-foreground text-center mb-16">Todo lo que necesitas saber</p>

        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger className="text-left text-lg">{faq.question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}


