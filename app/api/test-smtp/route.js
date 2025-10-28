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