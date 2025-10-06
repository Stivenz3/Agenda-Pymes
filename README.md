## Notificaciones (Resend/SMTP + WhatsApp Cloud)

### Variables de entorno requeridas

Crear `.env.local` y configurar en Vercel → Project → Settings → Environment Variables:

```
# URL de la app (para generar enlaces y uso del cliente)
NEXT_PUBLIC_APP_URL=https://agendat.vercel.app
APP_URL=https://agendat.vercel.app

# Resend
RESEND_API_KEY=REPLACE_ME
RESEND_FROM="Agenda‑T <notificaciones@agendapyme.app>"

# WhatsApp Cloud API (Meta)
WHATSAPP_TOKEN=REPLACE_ME
WHATSAPP_PHONE_ID=REPLACE_ME

# SMTP fallback (si no tienes dominio)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=tu_correo@gmail.com
SMTP_PASS=contraseña_de_aplicación
SMTP_FROM=tu_correo@gmail.com
```

### Obtener credenciales

1. Resend
   - Crear cuenta en `https://resend.com`.
   - Ir a Dashboard → API Keys → Create API Key → copiar `RESEND_API_KEY`.
   - Verificar dominio/remitente (Domains → Add Domain). Configurar DNS (SPF/DKIM).
   - Definir `RESEND_FROM` con remitente verificado (ej: `Agenda‑T <notificaciones@agendapyme.app>`).

2. WhatsApp Cloud API (Meta for Developers)
   - Crear App en `https://developers.facebook.com/`.
   - Agregar producto "WhatsApp".
   - Obtener `Permanent Token` (no el temporal) y `Phone number ID`.
   - En pruebas, los mensajes solo llegan a números registrados como receptores de prueba.

### Probar localmente

```bash
curl -X POST http://localhost:3000/api/notify/event \
  -H "Content-Type: application/json" \
  -d '{
    "event":"appointment_confirmed",
    "toEmail":"tucorreo@dominio.com",
    "data": {"businessName":"Demo","serviceName":"Corte","dateText":"Lun 10:00"}
  }'
```

WhatsApp (reemplaza con tu número E.164):

```bash
curl -X POST http://localhost:3000/api/notify/event \
  -H "Content-Type: application/json" \
  -d '{
    "event":"appointment_confirmed",
    "toPhone":"57XXXXXXXXXX",
    "data": {"businessName":"Demo","serviceName":"Corte","dateText":"Lun 10:00"}
  }'
```

# AgendaPyme

Sistema de reservas y recordatorios automáticos diseñado para pequeñas empresas que quieren crecer sin complicaciones.

## 🚀 Características

- **Sistema de PINs únicos**: Cada negocio tiene un PIN de 4 dígitos para que los clientes puedan reservar
- **Autenticación completa**: Registro e inicio de sesión con email/contraseña y Google OAuth
- **Gestión de negocios**: Crear y administrar múltiples negocios
- **Configuración de servicios**: Definir servicios con duración y precios
- **Horarios personalizables**: Configurar horarios de atención por día
- **Reservas en tiempo real**: Sistema de reservas con validación de disponibilidad
- **Dashboard completo**: Panel de administración para gestionar citas y negocios
- **Tema oscuro/claro**: Interfaz adaptable con modo oscuro
- **Responsive**: Diseño optimizado para móviles y desktop

## 🛠️ Tecnologías

- **Frontend**: Next.js 15, React 19, Tailwind CSS
- **Backend**: Firebase (Authentication, Firestore)
- **UI Components**: Shadcn/ui
- **Deployment**: Vercel
- **Pagos**: ePayco (próximamente)
- **Notificaciones**: Resend (próximamente)

## 📱 Flujo de Usuario

### Para Dueños de Negocio:
1. Se registran y pagan $2 para crear negocios
2. Crean su negocio y reciben un PIN único
3. Configuran servicios y horarios
4. Comparten el PIN con sus clientes
5. Gestionan reservas desde su dashboard

### Para Clientes:
1. Reciben el PIN del negocio
2. Van a `/reservar` o usan el link directo `/b/{PIN}`
3. Inician sesión (requerido)
4. Seleccionan servicio, fecha y hora
5. Confirman su reserva

## 🔧 Instalación

```bash
# Clonar el repositorio
git clone https://github.com/Stivenz3/Agenda-Pymes.git

# Instalar dependencias
pnpm install

# Configurar variables de entorno
cp .env.example .env.local

# Ejecutar en desarrollo
pnpm dev
```

## 🌐 Variables de Entorno

```env
NEXT_PUBLIC_FIREBASE_API_KEY=tu_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tu_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=tu_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=tu_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=tu_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=tu_measurement_id
```

## 📊 Estructura del Proyecto

```
├── app/                    # App Router de Next.js
│   ├── api/               # API Routes
│   ├── dashboard/         # Panel de administración
│   ├── b/[pin]/          # Páginas de reserva por PIN
│   ├── login/            # Páginas de autenticación
│   └── registro/
├── components/            # Componentes reutilizables
│   ├── ui/               # Componentes de Shadcn/ui
│   ├── landing/          # Componentes de la landing page
│   └── squares.jsx       # Fondo animado
├── lib/                  # Utilidades y configuración
│   ├── firebase.js       # Configuración de Firebase
│   ├── auth-provider.jsx # Context de autenticación
│   └── db.js            # Instancia de Firestore
└── styles/              # Estilos globales
```

## 🚀 Despliegue

El proyecto está configurado para desplegarse automáticamente en Vercel cuando se hace push a la rama main.

## 📄 Licencia

Apache-2.0 License

## 👨‍💻 Autor

Desarrollado por [Stivenz3](https://github.com/Stivenz3)

---

**AgendaPyme** - Organiza tus citas, olvida los olvidos.
