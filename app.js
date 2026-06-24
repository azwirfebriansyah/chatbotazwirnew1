require("dotenv").config();
const express = require("express");
const path = require("path");
const mysql = require("mysql2");
const multer = require("multer"); // Import multer untuk penanganan file
const { Telegraf } = require("telegraf");
const { GoogleGenAI } = require("@google/genai");

const app = express();

// Konfigurasi Penyimpanan File dari Website (Disimpan di memori ram sementara)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

// 1. Koneksi ke Database WampServer (MySQL port 3307)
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

// --- PERBAIKAN FUNGSI RETRY GEMINI (Lebih Kuat & Sensitif Terhadap Error Gambar) ---
async function panggilGeminiDenganRetry(contents, maxRetry = 3, delay = 3000) {
  for (let i = 0; i < maxRetry; i++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: contents,
      });
      return response.text; // Sukses -> Kembalikan teks jawaban
    } catch (error) {
      // Deteksi error sibuk 503, baik berbentuk angka status ataupun text pesan UNAVAILABLE
      const isServiceUnavailable =
        error.status === 503 ||
        (error.message && error.message.includes("503")) ||
        (error.message && error.message.includes("UNAVAILABLE"));

      if (isServiceUnavailable && i < maxRetry - 1) {
        console.log(
          `[Gemini Gambar/Teks Sibuk] Percobaan ke-${i + 1} antre. Mengulang dalam ${delay / 1000} detik...`,
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else {
        throw error; // Jika sudah mentok maxRetry atau jenis error lain, lemparkan keluar
      }
    }
  }
}

// --- LOGIKA UTAMA UNTUK TELEGRAM (Tetap Aktif) ---
bot.start((ctx) =>
  ctx.reply(
    `Halo ${ctx.from.first_name}! Ada yang bisa dibantu lewat Telegram Azwir Bot?`,
  ),
);
bot.on("text", async (ctx) => {
  const pesanUser = ctx.message.text;
  const namaUser = ctx.from.first_name;

  try {
    const balasanAI = await panggilGeminiDenganRetry(pesanUser);
    ctx.reply(balasanAI);

    // Simpan ke database
    db.query(
      "INSERT INTO riwayat_chat (sumber, nama_user, pesan_user, balasan_ai) VALUES (?, ?, ?, ?)",
      ["Telegram", namaUser, pesanUser, balasanAI],
    );
  } catch (e) {
    console.error("Error Telegram:", e.message);
    ctx.reply(
      "Maaf, server AI sedang mengalami antrean padat. Coba beberapa saat lagi ya.",
    );
  }
});
bot
  .launch()
  .then(() => console.log("Bot Telegram ChatbotAzwirNew telah Aktif!"));

// --- LOGIKA UTAMA WEBSITE (Mendukung Teks + Gambar/File) ---
app.post("/api/chat", upload.single("file"), async (req, res) => {
  const pesanTeks = req.body.message || "";
  const file = req.file;
  let namaFileLog = "-";

  try {
    let contentsPayload = [];

    // 1. Jika ada file yang diunggah
    if (file) {
      namaFileLog = file.originalname;

      // Jika tipenya gambar, konversi Buffer ke Base64 agar Gemini bisa 'melihat' gambarnya
      if (file.mimetype.startsWith("image/")) {
        contentsPayload.push({
          inlineData: {
            data: file.buffer.toString("base64"),
            mimeType: file.mimetype,
          },
        });
      } else {
        // Jika file non-gambar (pdf, doc, dll), berikan info nama teks ke AI
        contentsPayload.push(
          `[User mengunggah file non-gambar bernama: ${file.originalname}]`,
        );
      }
    }

    // 2. Pemetaan Teks Pesan
    if (pesanTeks) {
      contentsPayload.push(pesanTeks);
    } else if (file && !pesanTeks) {
      // Jika kirim gambar kosongan tanpa ngetik teks, suruh AI menjelaskan isinya secara otomatis
      contentsPayload.push(
        "Tolong jelaskan objek atau isi dari berkas/gambar ini.",
      );
    }

    // Panggil fungsi Gemini yang sudah dilengkapi Auto-Retry cerdas
    const balasanAI = await panggilGeminiDenganRetry(contentsPayload);

    // Kirim response sukses ke frontend website
    res.json({ reply: balasanAI });

    // Format penulisan teks pesan untuk log database WampServer
    const dataPesanLog = pesanTeks
      ? `${pesanTeks} (File: ${namaFileLog})`
      : `(Mengirim File: ${namaFileLog})`;

    const query =
      "INSERT INTO riwayat_chat (sumber, nama_user, pesan_user, balasan_ai) VALUES (?, ?, ?, ?)";
    db.query(
      query,
      ["Website", "User Website", dataPesanLog, balasanAI],
      (err) => {
        if (err) console.error("Gagal simpan ke database:", err.message);
        else
          console.log("Chat multimedia website sukses disimpan ke WampServer!");
      },
    );
  } catch (error) {
    console.error("Error Website Multimedia:", error.message);
    res.status(500).json({
      reply:
        "Server AI Google sedang sangat padat antrean. Tolong klik kirim ulang pesan/gambar kamu ya!",
    });
  }
});

module.exports = app;
