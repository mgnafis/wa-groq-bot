require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Simpan riwayat percakapan per user
const chatHistory = {};

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  },
});

// Tampilkan QR Code di terminal
client.on('qr', (qr) => {
  qrcode.generate(qr, { small: true });
  console.log('Scan QR Code di atas dengan WhatsApp kamu!');
});

client.on('ready', () => {
  console.log('✅ Bot WhatsApp siap digunakan!');
});

// Handler pesan masuk
client.on('message', async (message) => {
  // Abaikan pesan dari grup (opsional, hapus jika mau balas grup juga)
  if (message.from.includes('@g.us')) return;

  const userId = message.from;
  const userMessage = message.body;

  console.log(`📨 Pesan dari ${userId}: ${userMessage}`);

  // Inisialisasi history jika belum ada
  if (!chatHistory[userId]) {
    chatHistory[userId] = [];
  }

  // Tambahkan pesan user ke history
  chatHistory[userId].push({
    role: 'user',
    content: userMessage,
  });

  // Batasi history agar tidak terlalu panjang (10 pesan terakhir)
  if (chatHistory[userId].length > 10) {
    chatHistory[userId] = chatHistory[userId].slice(-10);
  }

  try {
    // Kirim ke Groq API
    const response = await groq.chat.completions.create({
      model: 'llama3-8b-8192', // atau 'mixtral-8x7b-32768'
      messages: [
        {
          role: 'system',
          content: 'Kamu adalah asisten AI yang ramah dan membantu. Jawab dalam bahasa yang sama dengan pengguna. Jawaban singkat, padat, dan jelas.',
        },
        ...chatHistory[userId],
      ],
      max_tokens: 1024,
      temperature: 0.7,
    });

    const botReply = response.choices[0].message.content;

    // Simpan balasan bot ke history
    chatHistory[userId].push({
      role: 'assistant',
      content: botReply,
    });

    // Kirim balasan ke WhatsApp
    await message.reply(botReply);
    console.log(`✅ Balas ke ${userId}: ${botReply}`);

  } catch (error) {
    console.error('❌ Error Groq API:', error.message);
    await message.reply('Maaf, terjadi kesalahan. Coba lagi ya! 🙏');
  }
});

client.initialize();
