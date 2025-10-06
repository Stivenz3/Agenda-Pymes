// Mini job: recorrer citas próximas y enviar recordatorios por email
import { Resend } from "resend"
import { db } from "../../../../lib/db-server"
import { collection, getDocs, query, where } from "firebase/firestore"

export async function POST() {
  try {
    const now = Date.now()
    const inOneHour = new Date(now + 60 * 60 * 1000).toISOString()
    const q = query(collection(db, "appointments"), where("startsAt", "<=", inOneHour))
    const snap = await getDocs(q)
    const resend = new Resend(process.env.RESEND_API_KEY)
    for (const d of snap.docs) {
      const a = d.data()
      if (a?.client?.email) {
        await resend.emails.send({
          from: "AgendaPyme <notificaciones@agendapyme.app>",
          to: a.client.email,
          subject: "Recordatorio de cita",
          html: `<p>Hola ${a.client.name}, te recordamos tu cita a las ${new Date(a.startsAt).toLocaleString()}.</p>`,
        })
      }
    }
    return new Response(JSON.stringify({ ok: true, count: snap.size }), { status: 200 })
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500 })
  }
}


