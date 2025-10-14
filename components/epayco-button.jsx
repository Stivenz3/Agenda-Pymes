"use client"

import { useEffect, useRef } from 'react'

export default function EpaycoButton({ userId }) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current || !userId) return

    // Limpiar contenido anterior
    containerRef.current.innerHTML = ''

    // Crear el script de ePayco
    const script = document.createElement('script')
    script.src = 'https://checkout.epayco.co/checkout.js'
    script.setAttribute('data-epayco-key', '4a7be971010f5f72365b4dfae46d888f')
    script.setAttribute('class', 'epayco-button')
    script.setAttribute('data-epayco-amount', '3')
    script.setAttribute('data-epayco-tax', '0.00')
    script.setAttribute('data-epayco-tax-ico', '0.00')
    script.setAttribute('data-epayco-tax-base', '3')
    script.setAttribute('data-epayco-name', 'Pago de suscripcion Agenda - T')
    script.setAttribute('data-epayco-description', 'Pago de suscripcion Agenda - T')
    script.setAttribute('data-epayco-currency', 'usd')
    script.setAttribute('data-epayco-country', 'CO')
    script.setAttribute('data-epayco-test', 'false')
    script.setAttribute('data-epayco-external', 'false')
    script.setAttribute('data-epayco-customer-id', userId) // Agregar el UID del usuario
    script.setAttribute('data-epayco-response', 'https://agendat.vercel.app/pago/confirmacion')
    script.setAttribute('data-epayco-confirmation', 'https://agendat.vercel.app/pago/gracias')
    script.setAttribute('data-epayco-button', 'https://multimedia.epayco.co/dashboard/btns/btn3.png')

    // Agregar el script al contenedor
    containerRef.current.appendChild(script)

    // Cleanup function
    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = ''
      }
    }
  }, [userId])

  return (
    <div className="w-full">
      <form ref={containerRef}>
        {/* El script se carga dinámicamente aquí */}
      </form>
    </div>
  )
}
