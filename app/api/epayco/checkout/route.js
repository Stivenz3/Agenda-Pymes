// Genera una URL de checkout de ePayco (modo sandbox) y redirige
export async function POST() {
  // Debes configurar tus credenciales públicas de ePayco en variables de entorno
  const publicKey = process.env.EPAYCO_PUBLIC_KEY
  const base = "https://secure.epayco.co/checkout"
  const amount = 2
  const description = "Acceso AgendaPyme"
  const currency = "USD"
  // Placeholder de link. Para producción, usa su API para generar token de checkout o formulario seguro.
  const params = new URLSearchParams({ value: String(amount), description, currency, public_key: publicKey })
  const redirect = `${base}?${params.toString()}`
  return new Response(JSON.stringify({ redirect }), { status: 200 })
}


