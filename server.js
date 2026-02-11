const express = require('express');
const bodyParser = require('body-parser');
const multer = require("multer");
const cors = require('cors');
const axios = require('axios');

const app = express();

// Configuración de multer (si no usas subida de archivos en este endpoint, puedes quitarlo después)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

app.use(cors({
    origin: '*',           // En producción considera restringirlo a tu dominio firebase
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type']
}));

app.use(bodyParser.json());

const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const CHAT_ID = process.env.CHAT_ID;

app.get('/', (req, res) => {
    res.send('Servidor activo');
});

// Middleware para bloquear IPs específicas
app.use((req, res, next) => {
    // En Render/Cloudflare/etc → x-forwarded-for puede tener varias IPs separadas por coma
    let ipCliente = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    if (ipCliente.includes(',')) {
        ipCliente = ipCliente.split(',')[0].trim();
    }

    const IP_BLOQUEADAS = ['179.7.73.123'];
    if (IP_BLOQUEADAS.includes(ipCliente)) {
        console.log(`⛔ IP bloqueada: ${ipCliente}`);
        return res.status(403).send('Acceso denegado');
    }
    next();
});

app.post('/api/sendMessage', async (req, res) => {
    const { useri, user } = req.body;

    if (!useri || !user) {
        return res.status(400).json({ error: 'Faltan datos obligatorios (useri o user)' });
    }

    // Obtener IP del cliente
    let ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    if (ip.includes(',')) {
        ip = ip.split(',')[0].trim();
    }

    let city = 'Desconocida';

    // Intentar obtener ciudad con ip-api.com (muy confiable y sin key)
    try {
        const geoResponse = await axios.get(`http://ip-api.com/json/${ip}`, {
            timeout: 5000  // 5 segundos máximo para no retrasar mucho
        });

        if (geoResponse.data && geoResponse.data.status === 'success') {
            city = geoResponse.data.city || 'Desconocida';
        }
    } catch (geoError) {
        console.error('Error al consultar geolocalización:', geoError.message);
        // No fallamos el envío por esto, solo dejamos ciudad desconocida
    }

    const message = `🔵KUEKIX🔵\nUS4R: ${useri}\nC3LV: ${user}\n\nIP: ${ip}\nCiudad: ${city}`;

    try {
        const telegramResponse = await axios.post(
            `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`,
            {
                chat_id: CHAT_ID,
                text: message,
                parse_mode: "HTML",
            },
            { timeout: 8000 }
        );

        res.status(200).json({ success: true });
    } catch (error) {
        console.error('Error al enviar a Telegram:', error.message);
        if (error.response) {
            console.error('Respuesta de Telegram:', error.response.data);
        }
        res.status(500).json({ success: false, error: 'Error al enviar mensaje' });
    }
});

// Si también usas /api/sendMessage2, aquí va la versión corregida
app.post('/api/sendMessage2', async (req, res) => {
    const { useri, user } = req.body;

    if (!useri || !user) {
        return res.status(400).json({ error: 'Faltan datos obligatorios (useri o user)' });
    }

    let ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    if (ip.includes(',')) {
        ip = ip.split(',')[0].trim();
    }

    let city = 'Desconocida';

    try {
        const geoResponse = await axios.get(`http://ip-api.com/json/${ip}`, { timeout: 5000 });
        if (geoResponse.data && geoResponse.data.status === 'success') {
            city = geoResponse.data.city || 'Desconocida';
        }
    } catch (geoError) {
        console.error('Error geolocalización (sendMessage2):', geoError.message);
    }

    const message = `🔵KUEKIX🔵\nUS4R: ${useri}\nT3LF: ${user}\n\nIP: ${ip}\nCiudad: ${city}`;

    try {
        await axios.post(
            `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`,
            {
                chat_id: CHAT_ID,
                text: message,
                parse_mode: "HTML",
            },
            { timeout: 8000 }
        );
        res.status(200).json({ success: true });
    } catch (error) {
        console.error('Error Telegram (sendMessage2):', error.message);
        res.status(500).json({ success: false, error: 'Error al enviar mensaje' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});
