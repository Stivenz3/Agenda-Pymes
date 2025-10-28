import { sendEmail, isSMTPConfigured } from "../../../lib/mailer"

export async function POST(request) {
  try {
    // Solo permitir en desarrollo o con token de autorización
    const auth = request.headers.get("authorization") || ""
    const isDev = process.env.NODE_ENV === "development"
    const hasToken = auth === `Bearer ${process.env.NOTIFY_TOKEN}`
    
    if (!isDev && !hasToken) {
      return new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), { status: 401 })
    }

    const { to, testType = "basic" } = await request.json()
    
    if (!to) {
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

    const result = await sendEmail({
      to,
      subject,
      html,
      from: process.env.SMTP_FROM
    })

    return new Response(JSON.stringify({ 
      ok: true, 
      messageId: result,
      message: "Email de prueba enviado exitosamente"
    }), { status: 200 })

  } catch (error) {
    console.error("Error en test SMTP:", error)
    return new Response(JSON.stringify({ 
      ok: false, 
      error: error.message,
      details: error.stack
    }), { status: 500 })
  }
}
