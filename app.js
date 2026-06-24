require("dotenv").config();
const express = require("express");
const path = require("path");
const mysql = require("mysql2");
const { Telegraf } = require("telegraf");
const { GoogleGenAI } = require("@google/genai");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

// 1. Koneksi ke Database WampServer
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});

db.connect((err) => {
  if (err) console.error("WampServer gagal terhubung:", err.message);
  else
    console.log(
      "Database WampServer terhubung aman di port " + process.env.DB_PORT,
    );
});

// 2. Inisialisasi AI Gemini & Bot Telegram
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const bot = new Telegraf(process.env.TELEGRAM_TOKEN);

// --- FUNGSI BARU: RETRY OTOMATIS JIKA SERVER GOOGLE SIBUK (ERROR 503) ---
async function panggilGeminiDenganRetry(pesan, maxRetry = 3, delay = 2000) {
  for (let i = 0; i < maxRetry; i++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: pesan,
      });
      return response.text; // Jika sukses, langsung kembalikan hasilnya
    } catch (error) {
      // Jika terkena error 503 (High Demand) dan jatah retry masih ada
      if (error.status === 503 && i < maxRetry - 1) {
        console.log(
          `[Gemini Sibuk] Percobaan ke-${i + 1} gagal. Mencoba lagi dalam ${delay / 1000} detik...`,
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else {
        throw error; // Jika error lain atau jatah retry habis, lempar errornya
      }
    }
  }
}

// --- LOGIKA UTAMA UNTUK TELEGRAM ---
bot.start((ctx) =>
  ctx.reply(
    `Halo ${ctx.from.first_name}! Ada yang bisa dibantu lewat Telegram Azwir Bot?`,
  ),
);
bot.on("text", async (ctx) => {
  const pesanUser = ctx.message.text;
  const namaUser = ctx.from.first_name;

  try {
    // Menggunakan fungsi retry yang baru kita buat
    const balasanAI = await panggilGeminiDenganRetry(pesanUser);

    ctx.reply(balasanAI);

    const query =
      "INSERT INTO riwayat_chat (sumber, nama_user, pesan_user, balasan_ai) VALUES (?, ?, ?, ?)";
    db.query(query, ["Telegram", namaUser, pesanUser, balasanAI], (err) => {
      if (err)
        console.error(
          "Gagal menyimpan chat Telegram ke database:",
          err.message,
        );
      else console.log("Chat Telegram berhasil disimpan ke WampServer!");
    });
  } catch (error) {
    console.error("Error final dari Telegram Gemini:", error.message);
    ctx.reply(
      "Maaf, server AI milik Google sedang sangat sibuk. Tolong kirim ulang pesanmu beberapa saat lagi ya!",
    );
  }
});
bot
  .launch()
  .then(() => console.log("Bot Telegram ChatbotAzwirNew telah Aktif!"));

// --- LOGIKA UTAMA UNTUK WEBSITE (API ENDPOINT) ---
app.post("/api/chat", async (req, res) => {
  const pesanUser = req.body.message;
  const namaUser = "User Website";

  try {
    // Menggunakan fungsi retry yang baru kita buat
    const balasanAI = await panggilGeminiDenganRetry(pesanUser);

    res.json({ reply: balasanAI });

    const query =
      "INSERT INTO riwayat_chat (sumber, nama_user, pesan_user, balasan_ai) VALUES (?, ?, ?, ?)";
    db.query(query, ["Website", namaUser, pesanUser, balasanAI], (err) => {
      if (err)
        console.error("Gagal menyimpan chat Website ke database:", err.message);
      else console.log("Chat Website berhasil disimpan ke WampServer!");
    });
  } catch (error) {
    console.error("Error final dari Website Gemini:", error.message);
    res.status(500).json({
      reply:
        "Server AI Google sedang sibuk menghadapi antrean padat. Coba klik kirim lagi ya!",
    });
  }
});

module.exports = app;
