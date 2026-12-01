-- =====================================================
-- SQL Penyewaan Lapangan Olahraga (SportField)
-- Database: sewa_lapangan
-- Sudah diperbaiki dan dilengkapi
-- =====================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `sewa_lapangan`
--
DROP DATABASE IF EXISTS `sewa_lapangan`;
CREATE DATABASE `sewa_lapangan` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE `sewa_lapangan`;

-- --------------------------------------------------------
-- Tabel: users
-- --------------------------------------------------------
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('penyewa','petugas','admin') NOT NULL,
  `no_hp` varchar(15) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Password semua akun: 123456 (bcrypt hash)
INSERT INTO `users` (`id`, `nama`, `username`, `password`, `role`, `no_hp`) VALUES
(1, 'Penyewa Pertama', 'penyewa1', '$2b$10$fhNrCpIvuAk60Oxi4ZGuMuK/pbpio9/pSd06toAbIM0VdF8/dCgni', 'penyewa', '081234567890'),
(2, 'Penyewa Kedua', 'penyewa2', '$2b$10$O1vqlaSnVFnsIlQbL.zw/upEdh2w7rmo1IPpIpl1/aD81ekJFY.Vm', 'penyewa', '081234567891'),
(3, 'Petugas Lapangan', 'petugas', '$2b$10$PHRN3XqmJyjI3ww47E0OnulF8YBXLrAYzekkmzyua89rdtbm8zA02', 'petugas', '081234567892'),
(4, 'Administrator', 'admin', '$2b$10$LpfFa5RzZ5CTa/bkgG8roOUSGy7lxm7.59.7wz07TZcubCR6jxo8e', 'admin', '081234567893');

-- --------------------------------------------------------
-- Tabel: jenis_lapangan
-- --------------------------------------------------------
CREATE TABLE `jenis_lapangan` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nama` varchar(50) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `jenis_lapangan` (`id`, `nama`) VALUES
(1, 'Sepak Bola'),
(2, 'Mini Soccer'),
(3, 'Futsal'),
(4, 'Voli'),
(5, 'Tennis'),
(6, 'Padel'),
(7, 'Badminton');

-- --------------------------------------------------------
-- Tabel: lapangan
-- --------------------------------------------------------
CREATE TABLE `lapangan` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nama` varchar(50) NOT NULL,
  `jenis_id` int NOT NULL,
  `gambar` varchar(255) DEFAULT NULL,
  `deskripsi` text DEFAULT NULL,
  `jam_buka` time NOT NULL,
  `jam_tutup` time NOT NULL,
  `jam_mulai_lampu` time NOT NULL,
  `status` enum('aktif','nonaktif') DEFAULT 'aktif',
  PRIMARY KEY (`id`),
  KEY `jenis_id` (`jenis_id`),
  CONSTRAINT `lapangan_ibfk_1` FOREIGN KEY (`jenis_id`) REFERENCES `jenis_lapangan` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Minimal 3 lapangan aktif
INSERT INTO `lapangan` (`id`, `nama`, `jenis_id`, `gambar`, `deskripsi`, `jam_buka`, `jam_tutup`, `jam_mulai_lampu`, `status`) VALUES
(1, 'Lapangan Futsal A', 3, NULL, 'Lapangan futsal indoor dengan rumput sintetis standar nasional.', '08:00:00', '23:00:00', '17:00:00', 'aktif'),
(2, 'Lapangan Badminton A', 7, NULL, 'Lapangan badminton karpet anti-slip dengan pencahayaan LED.', '08:00:00', '21:00:00', '17:00:00', 'aktif'),
(3, 'Lapangan Voli A', 4, NULL, 'Lapangan voli standar dengan pencahayaan lengkap.', '08:00:00', '22:00:00', '17:00:00', 'aktif'),
(4, 'Lapangan Futsal B', 3, NULL, 'Lapangan futsal vinyl indoor.', '08:00:00', '22:00:00', '17:00:00', 'aktif');

-- --------------------------------------------------------
-- Tabel: tarif
-- Setiap lapangan WAJIB punya 4 tarif:
--   weekday tanpa lampu, weekday pakai lampu,
--   weekend tanpa lampu, weekend pakai lampu
-- --------------------------------------------------------
CREATE TABLE `tarif` (
  `id` int NOT NULL AUTO_INCREMENT,
  `lapangan_id` int NOT NULL,
  `tipe_hari` enum('weekday','weekend') NOT NULL,
  `pakai_lampu` tinyint(1) NOT NULL,
  `harga_per_jam` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `lapangan_id` (`lapangan_id`),
  UNIQUE KEY `uq_tarif` (`lapangan_id`, `tipe_hari`, `pakai_lampu`),
  CONSTRAINT `tarif_ibfk_1` FOREIGN KEY (`lapangan_id`) REFERENCES `lapangan` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Tarif Lapangan Futsal A (id=1)
INSERT INTO `tarif` (`lapangan_id`, `tipe_hari`, `pakai_lampu`, `harga_per_jam`) VALUES
(1, 'weekday', 0, 50000.00),
(1, 'weekday', 1, 75000.00),
(1, 'weekend', 0, 75000.00),
(1, 'weekend', 1, 100000.00),

-- Tarif Lapangan Badminton A (id=2)
(2, 'weekday', 0, 40000.00),
(2, 'weekday', 1, 60000.00),
(2, 'weekend', 0, 60000.00),
(2, 'weekend', 1, 80000.00),

-- Tarif Lapangan Voli A (id=3)
(3, 'weekday', 0, 45000.00),
(3, 'weekday', 1, 65000.00),
(3, 'weekend', 0, 65000.00),
(3, 'weekend', 1, 85000.00),

-- Tarif Lapangan Futsal B (id=4)
(4, 'weekday', 0, 55000.00),
(4, 'weekday', 1, 80000.00),
(4, 'weekend', 0, 80000.00),
(4, 'weekend', 1, 110000.00);

-- --------------------------------------------------------
-- Tabel: booking
-- --------------------------------------------------------
CREATE TABLE `booking` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `lapangan_id` int NOT NULL,
  `tanggal` date NOT NULL,
  `jam_mulai` time NOT NULL,
  `jam_selesai` time NOT NULL,
  `durasi_jam` int NOT NULL,
  `total_biaya` decimal(10,2) NOT NULL,
  `status` enum('menunggu_pembayaran','dibayar','dibatalkan','selesai') DEFAULT 'menunggu_pembayaran',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `lapangan_id` (`lapangan_id`),
  KEY `idx_booking_tanggal` (`lapangan_id`, `tanggal`, `status`),
  CONSTRAINT `booking_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `booking_ibfk_2` FOREIGN KEY (`lapangan_id`) REFERENCES `lapangan` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Contoh data booking
INSERT INTO `booking` (`id`, `user_id`, `lapangan_id`, `tanggal`, `jam_mulai`, `jam_selesai`, `durasi_jam`, `total_biaya`, `status`, `created_at`) VALUES
(1, 1, 1, '2026-12-01', '08:00:00', '10:00:00', 2, 100000.00, 'dibatalkan', '2026-11-24 11:42:23'),
(2, 1, 1, '2026-12-01', '08:00:00', '10:00:00', 2, 100000.00, 'selesai', '2026-11-24 12:03:39');

-- --------------------------------------------------------
-- Tabel: audit_log
-- --------------------------------------------------------
CREATE TABLE `audit_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `aksi` varchar(100) NOT NULL,
  `booking_id` int DEFAULT NULL,
  `waktu` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `booking_id` (`booking_id`),
  KEY `idx_audit_waktu` (`waktu`),
  CONSTRAINT `audit_log_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `audit_log_ibfk_2` FOREIGN KEY (`booking_id`) REFERENCES `booking` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Contoh data audit log
INSERT INTO `audit_log` (`id`, `user_id`, `aksi`, `booking_id`, `waktu`) VALUES
(1, 1, 'Membuat booking', 1, '2026-11-24 11:42:23'),
(2, 3, 'Mengonfirmasi pembayaran', 1, '2026-11-24 11:48:52'),
(3, 3, 'Membatalkan booking', 1, '2026-11-24 11:55:41'),
(4, 3, 'Membuat booking', 2, '2026-11-24 12:03:39'),
(5, 3, 'Mengonfirmasi pembayaran', 2, '2026-11-24 12:05:11'),
(6, 3, 'Menyelesaikan booking', 2, '2026-11-24 12:08:11');

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
