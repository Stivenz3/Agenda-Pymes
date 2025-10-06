# 📧 Templates de Email para Agenda-T

## 🎨 Paleta de Colores
- **Primario**: #704AF0 (Púrpura)
- **Secundario**: #F8F9FA (Gris claro)
- **Texto**: #1A1A1A (Negro suave)
- **Acento**: #10B981 (Verde)

## 📝 Template de Verificación de Email

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verifica tu cuenta - Agenda-T</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #F8F9FA; }
        .container { max-width: 600px; margin: 0 auto; background-color: white; }
        .header { background: linear-gradient(135deg, #704AF0 0%, #8B5CF6 100%); padding: 40px 20px; text-align: center; }
        .logo { color: white; font-size: 28px; font-weight: bold; margin-bottom: 10px; }
        .tagline { color: rgba(255,255,255,0.9); font-size: 16px; }
        .content { padding: 40px 20px; }
        .title { color: #1A1A1A; font-size: 24px; font-weight: bold; margin-bottom: 20px; }
        .text { color: #4A5568; font-size: 16px; line-height: 1.6; margin-bottom: 20px; }
        .button { display: inline-block; background: linear-gradient(135deg, #704AF0 0%, #8B5CF6 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
        .footer { background-color: #F8F9FA; padding: 30px 20px; text-align: center; color: #6B7280; font-size: 14px; }
        .social { margin-top: 20px; }
        .social a { color: #704AF0; text-decoration: none; margin: 0 10px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">📅 Agenda-T</div>
            <div class="tagline">Organiza tus citas, olvida los olvidos</div>
        </div>
        
        <div class="content">
            <h1 class="title">¡Bienvenido a Agenda-T! 🎉</h1>
            
            <p class="text">Hola,</p>
            
            <p class="text">Gracias por registrarte en Agenda-T. Para activar tu cuenta y comenzar a gestionar tus citas, necesitamos verificar tu dirección de email.</p>
            
            <p class="text">Haz clic en el botón de abajo para verificar tu cuenta:</p>
            
            <a href="%LINK%" class="button">✅ Verificar mi cuenta</a>
            
            <p class="text">Si el botón no funciona, copia y pega este enlace en tu navegador:</p>
            <p class="text" style="word-break: break-all; background-color: #F8F9FA; padding: 10px; border-radius: 4px; font-family: monospace;">%LINK%</p>
            
            <p class="text">Si no creaste una cuenta en Agenda-T, puedes ignorar este email de forma segura.</p>
            
            <p class="text">¡Esperamos verte pronto!</p>
            
            <p class="text">El equipo de Agenda-T</p>
        </div>
        
        <div class="footer">
            <p>© 2025 Agenda-T. Todos los derechos reservados.</p>
            <div class="social">
                <a href="https://github.com/Stivenz3">GitHub</a>
                <a href="https://www.instagram.com/stiven_zd/">Instagram</a>
            </div>
        </div>
    </div>
</body>
</html>
```

## 🔐 Template de Recuperación de Contraseña

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Restablece tu contraseña - Agenda-T</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #F8F9FA; }
        .container { max-width: 600px; margin: 0 auto; background-color: white; }
        .header { background: linear-gradient(135deg, #704AF0 0%, #8B5CF6 100%); padding: 40px 20px; text-align: center; }
        .logo { color: white; font-size: 28px; font-weight: bold; margin-bottom: 10px; }
        .tagline { color: rgba(255,255,255,0.9); font-size: 16px; }
        .content { padding: 40px 20px; }
        .title { color: #1A1A1A; font-size: 24px; font-weight: bold; margin-bottom: 20px; }
        .text { color: #4A5568; font-size: 16px; line-height: 1.6; margin-bottom: 20px; }
        .button { display: inline-block; background: linear-gradient(135deg, #704AF0 0%, #8B5CF6 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
        .footer { background-color: #F8F9FA; padding: 30px 20px; text-align: center; color: #6B7280; font-size: 14px; }
        .social { margin-top: 20px; }
        .social a { color: #704AF0; text-decoration: none; margin: 0 10px; }
        .warning { background-color: #FEF3C7; border-left: 4px solid #F59E0B; padding: 15px; margin: 20px 0; border-radius: 4px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">📅 Agenda-T</div>
            <div class="tagline">Organiza tus citas, olvida los olvidos</div>
        </div>
        
        <div class="content">
            <h1 class="title">Restablece tu contraseña 🔐</h1>
            
            <p class="text">Hola,</p>
            
            <p class="text">Recibimos una solicitud para restablecer la contraseña de tu cuenta de Agenda-T.</p>
            
            <p class="text">Haz clic en el botón de abajo para crear una nueva contraseña:</p>
            
            <a href="%LINK%" class="button">🔑 Restablecer contraseña</a>
            
            <p class="text">Si el botón no funciona, copia y pega este enlace en tu navegador:</p>
            <p class="text" style="word-break: break-all; background-color: #F8F9FA; padding: 10px; border-radius: 4px; font-family: monospace;">%LINK%</p>
            
            <div class="warning">
                <p class="text" style="margin: 0; color: #92400E;"><strong>⚠️ Importante:</strong> Este enlace expirará en 1 hora por seguridad.</p>
            </div>
            
            <p class="text">Si no solicitaste restablecer tu contraseña, puedes ignorar este email de forma segura. Tu cuenta permanecerá protegida.</p>
            
            <p class="text">El equipo de Agenda-T</p>
        </div>
        
        <div class="footer">
            <p>© 2025 Agenda-T. Todos los derechos reservados.</p>
            <div class="social">
                <a href="https://github.com/Stivenz3">GitHub</a>
                <a href="https://www.instagram.com/stiven_zd/">Instagram</a>
            </div>
        </div>
    </div>
</body>
</html>
```

## 📋 Pasos para Configurar en Firebase

### 1. **Configurar Templates en Firebase Console**
1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Selecciona tu proyecto
3. **Authentication** → **Templates**
4. **Email address verification** → **Customize**
5. Copia el template HTML de verificación
6. **Password reset** → **Customize**
7. Copia el template HTML de recuperación

### 2. **Configurar Dominio Autorizado**
1. **Authentication** → **Settings** → **Authorized domains**
2. Agregar: `agendat.vercel.app`
3. Agregar: `localhost` (para desarrollo)

### 3. **Configurar SMTP (Opcional)**
1. **Authentication** → **Settings** → **SMTP settings**
2. Configurar tu propio servidor SMTP para emails personalizados

## 🔐 Implementación de 2FA (Opcional)

Para implementar 2FA con Firebase, necesitarías:
1. **Firebase Phone Auth** para SMS
2. **TOTP** con librerías como `speakeasy`
3. **Backup codes** para recuperación

¿Quieres que implementemos 2FA también?
