"use client"

import { useEffect } from 'react'

export default function EpaycoButton() {
  useEffect(() => {
    // Cargar el script de ePayco si no está ya cargado
    if (!document.querySelector('script[src="https://checkout.epayco.co/checkout.js"]')) {
      const script = document.createElement('script')
      script.src = 'https://checkout.epayco.co/checkout.js'
      script.async = true
      document.head.appendChild(script)
    }
  }, [])

  return (
    <div className="w-full">
      <form>
        <script 
          src="https://checkout.epayco.co/checkout.js"
          data-epayco-key="4a7be971010f5f72365b4dfae46d888f" 
          className="epayco-button" 
          data-epayco-amount="3" 
          data-epayco-tax="0.00"  
          data-epayco-tax-ico="0.00"               
          data-epayco-tax-base="3"
          data-epayco-name="Pago de suscripcion Agenda - T" 
          data-epayco-description="Pago de suscripcion Agenda - T" 
          data-epayco-currency="usd"    
          data-epayco-country="CO" 
          data-epayco-test="false" 
          data-epayco-external="false" 
          data-epayco-response="https://agendat.vercel.app/pago/confirmacion"  
          data-epayco-confirmation="https://agendat.vercel.app/pago/gracias" 
          data-epayco-button="https://multimedia.epayco.co/dashboard/btns/btn3.png"
        />
      </form>
    </div>
  )
}
