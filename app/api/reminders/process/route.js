// Mini job: recorrer citas próximas y enviar recordatorios por email (30 minutos antes)
import { db } from "../../../../lib/db-server"
import { collection, getDocs, query, where, doc, getDoc, updateDoc } from "firebase/firestore"
import { sendEmail, isGmailConfigured } from "../../../../lib/mailer"

export async function POST(req) {
  try {
    // Proteger invocaciones por CRON: acepta Authorization: Bearer CRON_SECRET o NOTIFY_TOKEN
    const auth = req.headers.get("authorization") || ""
    const allowed = [process.env.CRON_SECRET, process.env.NOTIFY_TOKEN].filter(Boolean)
    if (allowed.length && !allowed.some((t) => auth === `Bearer ${t}`)) {
      return new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), { status: 401 })
    }

    const now = Date.now()
    const inThirty = new Date(now + 30 * 60 * 1000).toISOString()
    const q = query(collection(db, "appointments"), where("startsAt", "<=", inThirty))
    const snap = await getDocs(q)
    for (const d of snap.docs) {
      const a = d.data()
      if (!a || a.status !== "confirmed") continue

      // Evitar duplicados: marcar en documento si ya se envió recordatorio
      if (a.reminderSentAt) continue

      const startsAt = new Date(a.startsAt)
      const minutesDiff = Math.floor((startsAt.getTime() - now) / 60000)
      if (minutesDiff > 30 || minutesDiff < 0) continue

      // Determinar datos de dueño (owner) para email
      let ownerEmail = null
      if (a.businessId) {
        try {
          const bizDoc = await getDoc(doc(db, "businesses", a.businessId))
          const biz = bizDoc.exists() ? bizDoc.data() : null
          ownerEmail = biz?.ownerEmail || null
          if (!ownerEmail && biz?.ownerUid) {
            const ownerDoc = await getDoc(doc(db, "users", biz.ownerUid))
            const owner = ownerDoc.exists() ? ownerDoc.data() : null
            ownerEmail = owner?.email || ownerEmail
          }
        } catch {}
      }

      const subject = "Recordatorio de cita (30 min)"
      const html = `<p style="font: 14px/1.6 system-ui, -apple-system, Segoe UI, Roboto, Arial">`+
        `Tienes una cita programada para <strong>${startsAt.toLocaleString("es-CO")}</strong>.<br/>`+
        `${a.businessName ? `Negocio: <strong>${a.businessName}</strong><br/>` : ""}`+
        `${a.serviceName ? `Servicio: <strong>${a.serviceName}</strong>` : ""}`+
        `</p>`

      async function send(to) {
        if (!to) return null
        if (isGmailConfigured()) {
          return await sendEmail({ to, subject, html })
        }
        // Fallback SMTP no implementado aquí; usar Gmail como canal único
        return null
      }

      // Enviar a cliente y dueño (si tienen email)
      await Promise.all([
        send(a.clientEmail || a?.client?.email),
        send(ownerEmail),
      ])

      // Marcar como enviado
      await updateDoc(doc(db, "appointments", d.id), { reminderSentAt: new Date().toISOString() })
    }
    return new Response(JSON.stringify({ ok: true, count: snap.size }), { status: 200 })
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500 })
  }
}


