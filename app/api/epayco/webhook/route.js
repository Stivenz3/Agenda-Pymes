import { db } from "../../../../lib/db-server"
import { doc, updateDoc } from "firebase/firestore"

export async function POST(request) {
  try {
    // ePayco enviará datos de la transacción. Valida firma en producción.
    const body = await request.json()
    const { uid, response } = body
    if (response === "Aceptada" && uid) {
      await updateDoc(doc(db, "users", uid), { paid: true })
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200 })
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500 })
  }
}


