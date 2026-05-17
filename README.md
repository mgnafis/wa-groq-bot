# WhatsApp AI Bot - Groq + whatsapp-web.js

Bot WhatsApp bertenaga Groq AI (LLaMA 3) dengan fitur memory percakapan.

## Setup Lokal

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy file env dan isi API key:
   ```bash
   cp .env.example .env
   # Edit .env, isi GROQ_API_KEY dari console.groq.com
   ```

3. Jalankan bot:
   ```bash
   npm start
   ```

4. Scan QR Code yang muncul di terminal dengan WhatsApp kamu.

## Deploy ke Render

1. Push repo ini ke GitHub
2. Buka render.com → New → Web Service
3. Connect repo GitHub kamu
4. Tambahkan environment variable: `GROQ_API_KEY`
5. Build Command: `npm install`
6. Start Command: `node index.js`
7. Klik Deploy, lalu buka Logs dan scan QR Code

## Ganti Model Groq

Edit baris `model` di `index.js`:
- `llama3-8b-8192` — cepat, ringan
- `llama3-70b-8192` — lebih pintar
- `mixtral-8x7b-32768` — context panjang

## Aktifkan Balas Grup

Hapus baris ini di `index.js`:
```js
if (message.from.includes('@g.us')) return;
```
