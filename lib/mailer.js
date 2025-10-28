// Mailer usando SendPulse SMTP
import nodemailer from "nodemailer"

// Caché del transporter SMTP
let transporter = null

function getTransporter() {
  if (transporter) return transporter
  
  // Verificar configuración SMTP
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("Configuración SMTP incompleta. Verifica SMTP_HOST, SMTP_USER y SMTP_PASS")
  }

  transporter = nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || "false").toLowerCase() === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    // Configuración adicional para SendPulse
    tls: {
      rejectUnauthorized: false
    }
  })

  return transporter
}

export async function sendEmail({ to, subject, html, from }) {
  if (!to) throw new Error("'to' es requerido")
  
  const sender = from || process.env.SMTP_FROM || process.env.SMTP_USER || "no-reply@agendat.app"
  const smtp = getTransporter()

  const info = await smtp.sendMail({
    from: sender,
    to: Array.isArray(to) ? to.join(", ") : to,
    subject: subject || "Notificación de Agenda-T",
    html: html || "",
  })

  return info?.messageId || true
}

export function isGmailConfigured() {
  // Cambiar nombre para mantener compatibilidad pero ahora verifica SMTP
  return isSMTPConfigured()
}

export function isSMTPConfigured() {
  try {
    return Boolean(
      process.env.SMTP_HOST && 
      process.env.SMTP_USER && 
      process.env.SMTP_PASS
    )
  } catch (e) {
    return false
  }
}


