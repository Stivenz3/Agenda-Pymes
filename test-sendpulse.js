// Test script para verificar SendPulse SMTP
import { sendEmail, isSMTPConfigured } from "./lib/mailer.js"

async function testSendPulse() {
  console.log("🔍 Verificando configuración SMTP...")
  
  if (!isSMTPConfigured()) {
    console.error("❌ SMTP no configurado")
    console.log("Variables requeridas:")
    console.log("- SMTP_HOST:", process.env.SMTP_HOST || "NO CONFIGURADO")
    console.log("- SMTP_USER:", process.env.SMTP_USER || "NO CONFIGURADO") 
    console.log("- SMTP_PASS:", process.env.SMTP_PASS ? "***CONFIGURADO***" : "NO CONFIGURADO")
    return
  }

  console.log("✅ SMTP configurado correctamente")
  console.log("📧 Enviando email de prueba...")

  try {
    const result = await sendEmail({
      to: "zzarzarr123@gmail.com", // Tu email para recibir la prueba
      subject: "Prueba SendPulse - AgendaPymes",
      html: `
        <h2>🎉 ¡SendPulse funciona correctamente!</h2>
        <p>Este es un email de prueba desde tu aplicación AgendaPymes.</p>
        <p><strong>Fecha:</strong> ${new Date().toLocaleString()}</p>
        <p><strong>Servidor:</strong> ${process.env.SMTP_HOST}</p>
        <hr>
        <p><em>Si recibes este email, significa que las notificaciones de citas funcionarán correctamente.</em></p>
      `
    })

    console.log("✅ Email enviado exitosamente!")
    console.log("📧 ID del mensaje:", result)
    console.log("📬 Revisa tu bandeja de entrada en zzarzarr123@gmail.com")
    
  } catch (error) {
    console.error("❌ Error enviando email:", error.message)
    console.error("Detalles:", error)
  }
}

// Ejecutar solo si es llamado directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  testSendPulse()
}

export { testSendPulse }
