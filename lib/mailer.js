// Mailer Gmail via Google API (OAuth2) usando credenciales locales `secret`
import fs from "fs"
import path from "path"
import { google } from "googleapis"

// Caché simple de cliente OAuth2 y tokens
let oauth2Client = null
let gmailClient = null

function loadCredentials() {
  // Permitir configurar ruta alternativa por ENV; default: ./secret
  const secretPath = process.env.GOOGLE_SECRET_PATH || path.join(process.cwd(), "secret")
  if (!fs.existsSync(secretPath)) {
    throw new Error("Archivo 'secret' con credenciales de Google no encontrado en la raíz del proyecto")
  }
  const raw = fs.readFileSync(secretPath, "utf8")
  const json = JSON.parse(raw)
  return json
}

function getOAuthClient() {
  if (oauth2Client) return oauth2Client
  const creds = loadCredentials()

  // Compatibilidad con credenciales de OAuth y Service Account
  if (creds.installed || creds.web) {
    const data = creds.installed || creds.web
    const clientId = data.client_id
    const clientSecret = data.client_secret
    const redirectUri = (data.redirect_uris && data.redirect_uris[0]) || "urn:ietf:wg:oauth:2.0:oob"
    oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri)

    // Tokens esperados en secret.tokens o variables de entorno
    const tokens = creds.tokens || (process.env.GMAIL_TOKENS ? JSON.parse(process.env.GMAIL_TOKENS) : null)
    if (!tokens || (!tokens.refresh_token && !tokens.access_token)) {
      throw new Error("El archivo 'secret' debe incluir 'tokens' con al menos 'refresh_token' para Gmail API")
    }
    oauth2Client.setCredentials(tokens)
    return oauth2Client
  }

  if (creds.type === "service_account") {
    // Soporte para Service Account con delegación a usuario final (requiere domain-wide delegation)
    const jwt = new google.auth.JWT({
      email: creds.client_email,
      key: creds.private_key,
      scopes: ["https://www.googleapis.com/auth/gmail.send"],
      subject: process.env.GMAIL_IMPERSONATE || creds.user || undefined,
    })
    oauth2Client = jwt
    return oauth2Client
  }

  throw new Error("Formato de 'secret' no soportado. Usa OAuth client (installed/web) con tokens o service_account")
}

function getGmailClient() {
  if (gmailClient) return gmailClient
  const auth = getOAuthClient()
  gmailClient = google.gmail({ version: "v1", auth })
  return gmailClient
}

function encodeMessage({ from, to, subject, html }) {
  const lines = []
  lines.push(`From: ${from}`)
  lines.push(`To: ${Array.isArray(to) ? to.join(", ") : to}`)
  lines.push("Content-Type: text/html; charset=UTF-8")
  lines.push("MIME-Version: 1.0")
  lines.push(`Subject: =?utf-8?B?${Buffer.from(subject || "").toString("base64")}?=`)
  lines.push("")
  lines.push(html || "")
  const message = lines.join("\r\n")
  return Buffer.from(message).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export async function sendEmail({ to, subject, html, from }) {
  if (!to) throw new Error("'to' es requerido")
  const sender = from || process.env.GMAIL_FROM || process.env.SMTP_FROM || process.env.SMTP_USER || "no-reply@agendat.app"
  const gmail = getGmailClient()

  const raw = encodeMessage({ from: sender, to, subject, html })
  const userId = "me"

  const res = await gmail.users.messages.send({ userId, requestBody: { raw } })
  return res?.data?.id || true
}

export function isGmailConfigured() {
  try {
    const c = loadCredentials()
    return Boolean(c)
  } catch (e) {
    return false
  }
}


