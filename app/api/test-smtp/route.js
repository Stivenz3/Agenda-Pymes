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

export async function POST(request) {
  try {
    const { toEmail, testType = "basic" } = await request.json()
    
    if (!toEmail) {
      return new Response(JSON.stringify({ ok: false, error: "Email 'to' is required" }), { status: 400 })
    }

    if (!isSMTPConfigured()) {
      return new Response(JSON.stringify({ 
        ok: false, 
        error: "SMTP not configured",
        details: {
          SMTP_HOST: process.env.SMTP_HOST ? "✅ Set" : "❌ Missing",
          SMTP_USER: process.env.SMTP_USER ? "✅ Set" : "❌ Missing", 
          SMTP_PASS: process.env.SMTP_PASS ? "✅ Set" : "❌ Missing"
        }
      }), { status: 500 })
    }

    let subject, html

    if (testType === "appointment") {
      subject = "🧪 Prueba de Notificación de Cita - AgendaPymes"
      html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #704AF0;">🎉 ¡Notificación de Cita Funcionando!</h2>
          <p>Esta es una prueba del sistema de notificaciones de AgendaPymes.</p>
          
          <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3>📅 Detalles de la Cita de Prueba:</h3>
            <p><strong>Negocio:</strong> Peluquería María</p>
            <p><strong>Servicio:</strong> Corte y Peinado</p>
            <p><strong>Cliente:</strong> Juan Pérez</p>
            <p><strong>Fecha:</strong> ${new Date().toLocaleDateString('es-ES')}</p>
            <p><strong>Hora:</strong> 14:30</p>
          </div>
          
          <p>Si recibes este email, significa que las notificaciones automáticas de citas funcionarán correctamente.</p>
          
          <hr style="margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">
            Enviado desde AgendaPymes - ${new Date().toLocaleString('es-ES')}
          </p>
        </div>
      `
    } else {
      subject = "🧪 Prueba SendPulse - AgendaPymes"
      html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #704AF0;">✅ SendPulse Configurado Correctamente</h2>
          <p>Este es un email de prueba desde tu aplicación AgendaPymes.</p>
          
          <div style="background: #e8f5e8; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3>🔧 Configuración SMTP:</h3>
            <p><strong>Servidor:</strong> ${process.env.SMTP_HOST}</p>
            <p><strong>Puerto:</strong> ${process.env.SMTP_PORT}</p>
            <p><strong>Usuario:</strong> ${process.env.SMTP_USER}</p>
            <p><strong>Fecha de prueba:</strong> ${new Date().toLocaleString('es-ES')}</p>
          </div>
          
          <p>¡Las notificaciones de citas están listas para funcionar!</p>
        </div>
      `
    }

    console.log("Enviando email de prueba a:", toEmail)
    const result = await sendEmail({
      to: toEmail,
      subject,
      html,
      from: process.env.SMTP_FROM
    })

    console.log("Resultado del envío:", result)

    return new Response(JSON.stringify({ 
      ok: true, 
      messageId: result,
      message: "Email de prueba enviado exitosamente",
      sentTo: toEmail,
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