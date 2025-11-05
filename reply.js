const { Client } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

async function initializeClient(retries = 3) {
    for (let i = 0; i < retries; i++) {
        try {
            const client = new Client({
                puppeteer: {
                    headless: true,
                    args: ['--no-sandbox', '--disable-setuid-sandbox'],
                    timeout: 60000
                }
            });

            client.on('qr', qr => {
                qrcode.generate(qr, { small: true });
            });

            client.on('ready', () => {
                console.log('Client is ready!');
            });

            client.on('message', async (message) => {
                try {
                    const chat = await message.getChat();
                    
                    if (!chat.isGroup) {
                        await client.sendMessage(message.from, 'This number is temporarily unavailable on WhatsApp. Your message has been received and will be seen after a few days.');
                        console.log(`Auto-reply sent to ${message.from}`);
                    }
                } catch (error) {
                    console.error('Error handling message:', error);
                }
            });

            await client.initialize();
            return client;
        } catch (error) {
            console.error(`Initialization attempt ${i + 1} failed:`, error.message);
            if (i < retries - 1) {
                console.log(`Retrying in 5 seconds...`);
                await new Promise(resolve => setTimeout(resolve, 5000));
            } else {
                throw error;
            }
        }
    }
}

initializeClient().catch(error => {
    console.error('Failed to initialize client after retries:', error);
    process.exit(1);
});
