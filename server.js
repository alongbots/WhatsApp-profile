const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
const port = 3000;

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { args: ['--no-sandbox'] }
});

// Show QR Code in terminal to login
client.on('qr', (qr) => {
    console.log('SCAN THIS QR CODE WITH WHATSAPP:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('WhatsApp Client is ready!');
});

// API Endpoint to fetch image
app.get('/fetch-pfp', async (req, res) => {
    const number = req.query.number; // Format: 1234567890
    
    if (!number) return res.status(400).send({ error: 'Number is required' });

    try {
        // WhatsApp IDs end with @c.us
        const chatId = number.includes('@c.us') ? number : `${number}@c.us`;
        const url = await client.getProfilePicUrl(chatId);
        
        if (url) {
            res.send({ success: true, url });
        } else {
            res.send({ success: false, message: 'No public profile image found' });
        }
    } catch (e) {
        res.status(500).send({ success: false, message: 'Error fetching image' });
    }
});

client.initialize();
app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
