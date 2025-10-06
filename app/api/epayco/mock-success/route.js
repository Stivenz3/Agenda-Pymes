import { db } from "../../../../lib/db-server"
import { doc, updateDoc } from "firebase/firestore"

export async function POST(request) {
  try {
    const { uid } = await request.json()
    if (!uid) return new Response(JSON.stringify({ ok: false, error: "uid requerido" }), { status: 400 })
    await updateDoc(doc(db, "users", uid), { paid: true })
    return new Response(JSON.stringify({ ok: true }), { status: 200 })
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500 })
  }
}


