import { sendEmail, isGmailConfigured } from "../../../lib/mailer"

export async function POST(request) {
  try {
    // Proteger este endpoint: requiere Authorization con NOTIFY_TOKEN o CRON_SECRET
    const auth = request.headers.get("authorization") || ""
    const tokens = [process.env.NOTIFY_TOKEN, process.env.CRON_SECRET].filter(Boolean)
    if (tokens.length && !tokens.some((t) => auth === `Bearer ${t}`)) {
      return new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), { status: 401 })
    }

    const body = await request.json()
    const { to, subject, html, from } = body
    if (!to || !subject || !html) {
      return new Response(JSON.stringify({ ok: false, error: "Missing required fields" }), { status: 400 })
    }
    if (!isGmailConfigured()) {
      return new Response(JSON.stringify({ ok: false, error: "Gmail API not configured" }), { status: 500 })
    }
    const id = await sendEmail({ to, subject, html, from })
    return new Response(JSON.stringify({ ok: true, id }), { status: 200 })
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500 })
  }
}


