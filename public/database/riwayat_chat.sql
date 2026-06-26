-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3307
-- Waktu pembuatan: 26 Jun 2026 pada 14.38
-- Versi server: 11.4.9-MariaDB
-- Versi PHP: 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Basis data: `chatbotazwirnew`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `riwayat_chat`
--

DROP TABLE IF EXISTS `riwayat_chat`;
CREATE TABLE IF NOT EXISTS `riwayat_chat` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sumber` varchar(20) NOT NULL,
  `nama_user` varchar(100) DEFAULT NULL,
  `pesan_user` text DEFAULT NULL,
  `balasan_ai` text DEFAULT NULL,
  `waktu` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `riwayat_chat`
--

INSERT INTO `riwayat_chat` (`id`, `sumber`, `nama_user`, `pesan_user`, `balasan_ai`, `waktu`) VALUES
(1, 'Website', 'User Website', 'halo', 'Halo!', '2026-06-24 12:52:36'),
(2, 'Website', 'User Website', 'halo', 'Halo juga! Ada yang bisa saya bantu?', '2026-06-24 12:56:42'),
(3, 'Website', 'User Website', 'siapakah presiden kita sekarang?', 'Presiden kita sekarang adalah **Joko Widodo**.', '2026-06-24 12:57:45'),
(4, 'Website', 'User Website', 'tahun berapakah sekarang?', 'Sekarang adalah tahun **2024**.', '2026-06-24 12:58:23'),
(5, 'Website', 'User Website', 'sekarang tahun 2026', 'Baik, Anda menyebutkan bahwa sekarang tahun 2026.\n\nSebagai model AI, saya tidak memiliki kesadaran waktu nyata atau kalender pribadi seperti manusia. Informasi yang saya miliki berasal dari data pelatihan saya, dan tidak diperbarui secara *real-time*.\n\nJadi, saya tidak bisa mengonfirmasi atau menyangkal tahun berapa sekarang berdasarkan pengetahuan saya sendiri. Namun, jika Anda ingin saya berinteraksi atau memberikan informasi dengan asumsi bahwa tahunnya adalah 2026, saya bisa melakukannya.', '2026-06-24 13:11:34'),
(6, 'Website', 'User Website', 'halo (File: -)', 'Halo! Ada yang bisa saya bantu?', '2026-06-24 13:16:35'),
(7, 'Website', 'User Website', 'biskah merangkum isi dukumen saya? (File: -)', 'Ya, saya bisa merangkum isi dokumen Anda!\n\nNamun, saya tidak bisa mengakses dokumen yang ada di komputer atau perangkat Anda secara langsung.\n\n**Agar saya bisa merangkumnya, Anda perlu:**\n\n1.  **Menyalin (copy) seluruh teks dokumen tersebut.**\n2.  **Menempelkannya (paste) langsung ke dalam chat ini.**\n\nSetelah Anda menempelkan teksnya, saya akan dengan senang hati membantu Anda merangkumnya. Anda juga bisa memberi tahu saya:\n\n*   Seberapa panjang ringkasan yang Anda inginkan (misalnya, satu paragraf, poin-poin utama, ringkasan mendalam)?\n*   Apakah ada aspek tertentu yang harus saya fokuskan?\n\nSilakan berikan teksnya!', '2026-06-24 13:17:03'),
(8, 'Website', 'User Website', 'bisakah kamu menulis ulang text yang ada digambar ini? (File: 2026-03-19_145057.png)', 'Teks yang ada di gambar tersebut adalah:\n\n**RRI**\n**RADIO REPUBLIK INDONESIA**', '2026-06-24 13:23:08'),
(9, 'Website', 'User Website', 'halo (File: -)', 'Halo!', '2026-06-24 13:54:46'),
(10, 'Website', 'User Website', 'halo (File: -)', 'Halo juga! Ada yang bisa saya bantu? 😊', '2026-06-26 11:32:45'),
(11, 'Website', 'User Website', 'halo (File: -)', 'Halo! Ada yang bisa saya bantu?', '2026-06-26 12:08:04'),
(12, 'Website', 'User Website', 'halo (File: -)', 'Halo juga! Apa kabar?', '2026-06-26 14:34:36');
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
