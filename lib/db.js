import { getApp } from "firebase/app"
import { getFirestore } from "firebase/firestore"

const app = getApp()
export const db = getFirestore(app)

// Colecciones y modelo propuesto:
// businesses/{businessId} {
//   ownerUid, name, slug, timezone, services: [{id, name, durationMinutes, price}], hours, createdAt
// }
// users/{uid} { role: 'admin'|'client', businesses: [businessId], createdAt }
// appointments/{appointmentId} {
//   businessId, client: { name, phone, email }, serviceId, startsAt, endsAt, status: 'scheduled'|'cancelled'|'completed', createdAt
// }
// reminders/{reminderId} { appointmentId, channel: 'whatsapp'|'sms'|'email', scheduledFor, sentAt, status }


