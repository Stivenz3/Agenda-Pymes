export async function sendNotificationEvent({ event, toEmail, toPhone, data }) {
  try {
    const base = process.env.NEXT_PUBLIC_APP_URL || ""
    const resp = await fetch(`${base}/api/notify/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, toEmail, toPhone, data }),
    })
    return await resp.json()
  } catch (e) {
    console.error("sendNotificationEvent error", e)
    return { ok: false, error: String(e) }
  }
}


