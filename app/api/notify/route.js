import { Resend } from "resend"

export async function POST(request) {
  try {
    const body = await request.json()
    const { to, subject, html } = body
    const resend = new Resend(process.env.RESEND_API_KEY)
    const resp = await resend.emails.send({ from: "AgendaPyme <notificaciones@agendapyme.app>", to, subject, html })
    return new Response(JSON.stringify({ ok: true, id: resp.id }), { status: 200 })
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500 })
  }
}


