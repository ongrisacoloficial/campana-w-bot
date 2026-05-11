const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(express.json());

const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const ACCESS_TOKEN = process.env.ACCESS_TOKEN;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;

// =============================================
// RESPUESTAS AUTOMÁTICAS - Edita aquí las tuyas
// =============================================
const respuestas = {
  "hola":       "👋 ¡Hola! Bienvenido a *Campaña W*. ¿En qué podemos ayudarte?\n\nEscribe una opción:\n1️⃣ Precios\n2️⃣ Servicios\n3️⃣ Horarios\n4️⃣ Hablar con un asesor",
  "precio":     "💰 *Nuestros precios:*\n\n• Plan Básico: $50.000/mes\n• Plan Pro: $120.000/mes\n• Plan Premium: $250.000/mes\n\n¿Deseas más información de algún plan?",
  "precios":    "💰 *Nuestros precios:*\n\n• Plan Básico: $50.000/mes\n• Plan Pro: $120.000/mes\n• Plan Premium: $250.000/mes\n\n¿Deseas más información de algún plan?",
  "servicio":   "🎯 *Nuestros servicios:*\n\n• Publicidad digital\n• Gestión de redes sociales\n• Diseño gráfico\n• Campañas pagadas\n\nEscribe el servicio que te interesa para más detalles.",
  "servicios":  "🎯 *Nuestros servicios:*\n\n• Publicidad digital\n• Gestión de redes sociales\n• Diseño gráfico\n• Campañas pagadas\n\nEscribe el servicio que te interesa para más detalles.",
  "horario":    "🕐 *Horario de atención:*\n\nLunes a Viernes: 8am - 6pm\nSábados: 9am - 1pm\n\nFuera de horario respondemos el siguiente día hábil. 📅",
  "horarios":   "🕐 *Horario de atención:*\n\nLunes a Viernes: 8am - 6pm\nSábados: 9am - 1pm\n\nFuera de horario respondemos el siguiente día hábil. 📅",
  "asesor":     "👤 Un asesor se comunicará contigo en los próximos minutos.\n\n⏰ Tiempo de respuesta: 5-10 minutos en horario hábil.",
  "1":          "💰 *Nuestros precios:*\n\n• Plan Básico: $50.000/mes\n• Plan Pro: $120.000/mes\n• Plan Premium: $250.000/mes",
  "2":          "🎯 *Nuestros servicios:*\n\n• Publicidad digital\n• Gestión de redes sociales\n• Diseño gráfico\n• Campañas pagadas",
  "3":          "🕐 *Horario:* Lunes a Viernes 8am-6pm | Sábados 9am-1pm",
  "4":          "👤 Un asesor te contactará pronto. ¡Gracias por tu paciencia!",
  "gracias":    "🙏 ¡Con mucho gusto! Estamos para servirte. ¿Hay algo más en que podamos ayudarte?",
  "adios":      "👋 ¡Hasta luego! Fue un placer atenderte. Vuelve cuando gustes. 😊",
};

const MENSAJE_DEFAULT = "Hola 👋 Gracias por escribirnos a *Campaña W*.\n\nPor el momento no reconocemos tu consulta. Un asesor te responderá pronto.\n\nO escribe:\n• *precio* para ver tarifas\n• *servicios* para ver lo que hacemos\n• *horario* para saber cuándo atendemos";

// =============================================
// FUNCIÓN PARA ENVIAR MENSAJES
// =============================================
async function enviarMensaje(telefono, mensaje) {
  try {
    await axios.post(
      `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to: telefono,
        type: "text",
        text: { body: mensaje }
      },
      {
        headers: {
          Authorization: `Bearer ${ACCESS_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );
    console.log(`✅ Mensaje enviado a ${telefono}`);
  } catch (error) {
    console.error("❌ Error enviando mensaje:", error.response?.data || error.message);
  }
}

// =============================================
// FUNCIÓN PARA ENVIAR IMAGEN
// =============================================
async function enviarImagen(telefono, urlImagen, caption = "") {
  try {
    await axios.post(
      `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to: telefono,
        type: "image",
        image: { link: urlImagen, caption }
      },
      {
        headers: {
          Authorization: `Bearer ${ACCESS_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );
    console.log(`✅ Imagen enviada a ${telefono}`);
  } catch (error) {
    console.error("❌ Error enviando imagen:", error.response?.data || error.message);
  }
}

// =============================================
// WEBHOOK - VERIFICACIÓN (Meta lo requiere)
// =============================================
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('✅ Webhook verificado por Meta');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// =============================================
// WEBHOOK - RECIBIR MENSAJES
// =============================================
app.post('/webhook', async (req, res) => {
  res.sendStatus(200); // Responde rápido a Meta

  try {
    const entry = req.body.entry?.[0];
    const changes = entry?.changes?.[0];
    const value = changes?.value;

    if (!value?.messages) return;

    const mensaje = value.messages[0];
    const telefono = mensaje.from;
    const tipo = mensaje.type;

    let textoRecibido = "";

    if (tipo === "text") {
      textoRecibido = mensaje.text.body.toLowerCase().trim();
    } else if (tipo === "interactive") {
      textoRecibido = mensaje.interactive?.button_reply?.id || 
                      mensaje.interactive?.list_reply?.id || "";
    }

    console.log(`📩 Mensaje de ${telefono}: ${textoRecibido}`);

    // Buscar respuesta automática
    let respuesta = MENSAJE_DEFAULT;
    for (const [clave, texto] of Object.entries(respuestas)) {
      if (textoRecibido.includes(clave)) {
        respuesta = texto;
        break;
      }
    }

    await enviarMensaje(telefono, respuesta);

  } catch (err) {
    console.error("❌ Error procesando mensaje:", err.message);
  }
});
// =============================================
// POLÍTICA DE PRIVACIDAD
// =============================================
app.get('/privacy', (req, res) => {
  res.send(`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Política de Privacidad - Campaña W</title><style>body{font-family:Arial,sans-serif;max-width:800px;margin:40px auto;padding:20px}h1{color:#25D366}h2{color:#128C7E}</style></head><body><h1>Política de Privacidad - Campaña W</h1><p><strong>Última actualización:</strong> 10 de mayo de 2026</p><h2>1. Información que recopilamos</h2><p>Campaña W recopila únicamente el número de teléfono y los mensajes enviados por los usuarios a través de WhatsApp Business API para brindar atención al cliente.</p><h2>2. Uso de la información</h2><p>La información se usa exclusivamente para responder mensajes. No vendemos ni compartimos datos con terceros.</p><h2>3. Contacto</h2><p>Email: fundacionrisacol@gmail.com<br>WhatsApp: +57 300 5004848</p></body></html>`);
});

// =============================================
// RUTA DE ESTADO
// =============================================
app.get('/', (req, res) => {
  res.json({ 
    status: '✅ Bot Campaña W activo',
    version: '1.0',
    timestamp: new Date().toISOString()
  });
});

// =============================================
// INICIAR SERVIDOR
// =============================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Bot Campaña W corriendo en puerto ${PORT}`);
  console.log(`📱 Phone Number ID: ${PHONE_NUMBER_ID}`);
  console.log(`🔑 Verify Token: ${VERIFY_TOKEN}`);
});
