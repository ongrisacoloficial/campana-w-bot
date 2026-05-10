# 🚀 Instrucciones de Despliegue - Bot Campaña W

## Archivos incluidos
- index.js → El servidor principal del bot
- .env → Tus credenciales (NO subir a GitHub)
- package.json → Dependencias del proyecto
- .gitignore → Protege tus credenciales

## Paso 1 — Subir a Railway

1. Ve a https://railway.app
2. Inicia sesión con GitHub
3. Clic en "New Project" → "Deploy from GitHub repo"
4. Sube estos archivos a un repositorio privado de GitHub
5. Railway lo detecta automáticamente

## Paso 2 — Variables de entorno en Railway

En Railway → tu proyecto → Variables, agrega:

PHONE_NUMBER_ID = 1025879107277350
WABA_ID = 1665268354888397
ACCESS_TOKEN = (el token que generaste)
VERIFY_TOKEN = campanaW2024

## Paso 3 — Configurar Webhook en Meta

1. Ve a developers.facebook.com → Campaña W → WhatsApp → Configuración
2. En "Webhook URL" pega: https://TU-URL-RAILWAY.up.railway.app/webhook
3. En "Verify Token" escribe: campanaW2024
4. Clic en "Verificar y guardar"
5. Suscríbete al evento: messages

## ✅ Listo — Tu bot está activo

Palabras clave que responde automáticamente:
- hola, precio/precios, servicio/servicios
- horario/horarios, gracias, adios
- 1, 2, 3, 4 (opciones del menú)

## Personalizar respuestas

Edita el objeto `respuestas` en index.js para cambiar
los textos según tu negocio.
