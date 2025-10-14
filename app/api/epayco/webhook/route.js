import { db } from "../../../../lib/db-server"
import { doc, updateDoc, getDoc } from "firebase/firestore"

export async function POST(request) {
  try {
    const body = await request.json()
    console.log("ePayco webhook received:", body)
    
    // Extraer datos relevantes del webhook de ePayco
    const { 
      x_response, // Estado de la transacción
      x_transaction_id, // ID de la transacción
      x_customer_id, // ID del cliente (debería ser el UID del usuario)
      x_amount, // Monto
      x_currency_code, // Moneda
      x_signature // Firma para validación
    } = body

    // Validar que sea un pago exitoso
    if (x_response === "Aceptada" && x_customer_id && x_amount === "3.00") {
      console.log(`Processing successful payment for user: ${x_customer_id}`)
      
      // Verificar que el usuario existe
      const userDoc = await getDoc(doc(db, "users", x_customer_id))
      if (userDoc.exists()) {
        // Actualizar el estado de pago
        await updateDoc(doc(db, "users", x_customer_id), { 
          paid: true,
          paymentDate: new Date(),
          transactionId: x_transaction_id
        })
        console.log(`✅ User ${x_customer_id} marked as premium`)
      } else {
        console.log(`❌ User ${x_customer_id} not found`)
      }
    } else {
      console.log(`❌ Payment not accepted. Response: ${x_response}, Amount: ${x_amount}`)
    }
    
    return new Response(JSON.stringify({ ok: true }), { status: 200 })
  } catch (e) {
    console.error("Webhook error:", e)
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500 })
  }
}


