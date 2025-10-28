import { sendEmail, isSMTPConfigured } from "../../../lib/mailer"

export async function GET() {
  try {
    // Verificar configuración SMTP
    const config = {
      SMTP_HOST: process.env.SMTP_HOST ? "✅ Configurado" : "❌ No configurado",
      SMTP_PORT: process.env.SMTP_PORT ? "✅ Configurado" : "❌ No configurado", 
      SMTP_USER: process.env.SMTP_USER ? "✅ Configurado" : "❌ No configurado",
      SMTP_PASS: process.env.SMTP_PASS ? "✅ Configurado" : "❌ No configurado",
      SMTP_FROM: process.env.SMTP_FROM ? "✅ Configurado" : "❌ No configurado",
      NODE_ENV: process.env.NODE_ENV || "No definido"
    }

    return new Response(JSON.stringify({
      ok: true,
      message: "Diagnóstico de configuración SMTP",
      config,
      timestamp: new Date().toISOString()
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    })

  } catch (error) {
    return new Response(JSON.stringify({
      ok: false,
      error: error.message,
      timestamp: new Date().toISOString()
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    })
  }
}

export async function POST() {
  try {
    if (!isSMTPConfigured()) {
      return new Response(JSON.stringify({ 
        ok: false, 
        error: "SMTP no configurado",
        details: {
          SMTP_HOST: process.env.SMTP_HOST ? "✅ Set" : "❌ Missing",
          SMTP_USER: process.env.SMTP_USER ? "✅ Set" : "❌ Missing", 
          SMTP_PASS: process.env.SMTP_PASS ? "✅ Set" : "❌ Missing"
        }
      }), { status: 500 })
    }

    const testEmail = "zzarzarr123@gmail.com"
    const subject = "🧪 Prueba SendPulse - AgendaPymes"
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #704AF0;">✅ SendPulse Funcionando Correctamente</h2>
        <p>Este es un email de prueba desde tu aplicación AgendaPymes en producción.</p>
        
        <div style="background: #e8f5e8; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h3>🔧 Configuración SMTP:</h3>
          <p><strong>Servidor:</strong> ${process.env.SMTP_HOST}</p>
          <p><strong>Puerto:</strong> ${process.env.SMTP_PORT}</p>
          <p><strong>Usuario:</strong> ${process.env.SMTP_USER}</p>
          <p><strong>Fecha de prueba:</strong> ${new Date().toLocaleString('es-ES')}</p>
        </div>
        
        <p>¡Las notificaciones de citas están funcionando correctamente!</p>
        
        <hr style="margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">
          Enviado desde AgendaPymes - ${new Date().toLocaleString('es-ES')}
        </p>
      </div>
    `

    console.log("Enviando email de prueba a:", testEmail)
    const result = await sendEmail({
      to: testEmail,
      subject,
      html,
      from: process.env.SMTP_FROM
    })

    console.log("Resultado del envío:", result)

    return new Response(JSON.stringify({ 
      ok: true, 
      messageId: result,
      message: "Email de prueba enviado exitosamente",
      sentTo: testEmail,
      timestamp: new Date().toISOString()
    }), { status: 200 })

  } catch (error) {
    console.error("Error enviando email de prueba:", error)
    return new Response(JSON.stringify({ 
      ok: false, 
      error: error.message,
      details: error.stack,
      timestamp: new Date().toISOString()
    }), { status: 500 })
  }
}