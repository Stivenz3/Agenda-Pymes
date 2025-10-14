import nodemailer from "nodemailer"
import { sendEmail, isGmailConfigured } from "../../../../lib/mailer"

// WhatsApp Cloud API helper
async function sendWhatsAppMessage({ phone, body }) {
  const token = process.env.WHATSAPP_TOKEN
  const phoneId = process.env.WHATSAPP_PHONE_ID
  if (!token || !phoneId) {
    throw new Error("WhatsApp Cloud API no configurado")
  }
  const url = `https://graph.facebook.com/v19.0/${phoneId}/messages`
  const payload = {
    messaging_product: "whatsapp",
    to: phone,
    type: "text",
    text: { body },
  }
  const resp = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })
  if (!resp.ok) {
    const txt = await resp.text()
    throw new Error(`WhatsApp error: ${resp.status} ${txt}`)
  }
  return await resp.json()
}

function renderEmail({ title, lines, cta }) {
  const brand = {
    primary: "#704AF0",
  }
  const appUrl = process.env.APP_URL || "https://agendat.vercel.app"
  const content = lines.map((l) => `<p style='margin:8px 0'>${l}</p>`).join("")
  const ctaBtn = cta
    ? `<p style='margin-top:16px'><a href='${cta.href}' style='background:${brand.primary};color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none'>${cta.label}</a></p>`
    : ""
  return `
  <div style='font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#0b0b0c;padding:24px'>
    <div style='max-width:560px;margin:0 auto;background:#111114;border:1px solid #222229;border-radius:12px;padding:24px;color:#e5e7eb'>
      <div style='display:flex;gap:12px;align-items:center;margin-bottom:8px'>
        <img src='${appUrl}/agenda-pymes-logo.png' width='28' height='28' alt='Agenda-T'/>
        <strong style='font-size:18px'>Agenda‑T</strong>
      </div>
      <h1 style='font-size:20px;margin:12px 0;color:#fff'>${title}</h1>
      ${content}
      ${ctaBtn}
      <p style='margin-top:24px;color:#9ca3af;font-size:12px'>Este es un mensaje automático. No respondas a este correo.</p>
    </div>
  </div>`
}

function buildTemplates(event, data) {
  switch (event) {
    case "appointment_created": {
      const title = "Nueva reserva creada"
      const lines = [
        `Negocio: ${data.businessName}`,
        data.businessAddress ? `Dirección: ${data.businessAddress}` : null,
        `Cliente: ${data.clientName} (${data.clientPhone || "sin teléfono"})`,
        `Servicio: ${data.serviceName}`,
        `Fecha: ${data.dateText}`,
      ].filter(Boolean)
      const cta = { href: `https://agendat.vercel.app/mis-citas`, label: "Ver mis citas" }
      const wa = `✅ Nueva reserva\n${lines.join("\n")}\nID: ${data.appointmentId}`
      return { title, html: renderEmail({ title, lines, cta }), whatsapp: wa }
    }
    case "appointment_confirmed": {
      const title = "Tu reserva fue confirmada"
      const lines = [
        `Negocio: ${data.businessName}`,
        data.businessAddress ? `Dirección: ${data.businessAddress}` : null,
        `Servicio: ${data.serviceName}`,
        `Fecha: ${data.dateText}`,
      ].filter(Boolean)
      const cta = { href: `https://agendat.vercel.app/mis-citas`, label: "Ver detalles" }
      const wa = `✅ Reserva confirmada\n${lines.join("\n")}`
      return { title, html: renderEmail({ title, lines, cta }), whatsapp: wa }
    }
    case "appointment_cancelled_by_client": {
      const title = "Reserva cancelada por el cliente"
      const lines = [
        `Negocio: ${data.businessName}`,
        data.businessAddress ? `Dirección: ${data.businessAddress}` : null,
        `Cliente: ${data.clientName}`,
        `Servicio: ${data.serviceName}`,
        `Motivo: ${data.reason || "No especificado"}`,
        `Fecha: ${data.dateText}`,
      ].filter(Boolean)
      const wa = `⚠️ Reserva cancelada por el cliente\n${lines.join("\n")}`
      return { title, html: renderEmail({ title, lines }), whatsapp: wa }
    }
    case "appointment_cancelled_by_business": {
      const title = "Tu reserva fue cancelada por el negocio"
      const lines = [
        `Negocio: ${data.businessName}`,
        data.businessAddress ? `Dirección: ${data.businessAddress}` : null,
        `Servicio: ${data.serviceName}`,
        `Motivo: ${data.reason || "No especificado"}`,
        `Fecha: ${data.dateText}`,
      ].filter(Boolean)
      const wa = `⚠️ Reserva cancelada por el negocio\n${lines.join("\n")}`
      return { title, html: renderEmail({ title, lines }), whatsapp: wa }
    }
    default:
      return { title: "Notificación", html: renderEmail({ title: "Notificación", lines: ["Tienes una novedad"] }), whatsapp: "Tienes una novedad" }
  }
}

export async function POST(req) {
  try {
    // Permitir solo llamados desde el mismo origen (frontend propio) o desde Vercel cron
    const origin = req.headers.get("origin") || ""
    const host = req.headers.get("host") || ""
    const authHeader = req.headers.get("authorization") || ""
    const appUrl = process.env.APP_URL || "https://agendat.vercel.app"
    const allowedHost = appUrl.replace(/^https?:\/\//, "")
    const tokens = [process.env.NOTIFY_TOKEN, process.env.CRON_SECRET].filter(Boolean)
    const tokenOk = tokens.length ? tokens.some((t) => authHeader === `Bearer ${t}`) : false
    if ((!origin || (!origin.includes(allowedHost) && !host.includes(allowedHost))) && !tokenOk) {
      return new Response(JSON.stringify({ ok: false, error: "Forbidden" }), { status: 403 })
    }

    const { event, toEmail, toPhone, data } = await req.json()
    if (!event) return new Response(JSON.stringify({ ok: false, error: "Missing event" }), { status: 400 })

    const { title, html, whatsapp } = buildTemplates(event, data || {})

    const results = { email: null, whatsapp: null }

    // Email via Gmail API (preferente) o SMTP (fallback). Resend eliminado.
    if (toEmail) {
      if (isGmailConfigured()) {
        const id = await sendEmail({ to: toEmail, subject: title, html, from: process.env.GMAIL_FROM || undefined })
        results.email = id || true
      } else if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: String(process.env.SMTP_SECURE || "false").toLowerCase() === "true",
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        })
        const info = await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: toEmail,
          subject: title,
          html,
        })
        results.email = info?.messageId || true
      }
    }

    // WhatsApp via Cloud API
    if (toPhone) {
      const wa = await sendWhatsAppMessage({ phone: toPhone, body: whatsapp })
      results.whatsapp = wa?.messages?.[0]?.id || true
    }

    return new Response(JSON.stringify({ ok: true, results }), { status: 200 })
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500 })
  }
}


