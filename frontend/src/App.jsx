import { Routes, Route, Navigate } from 'react-router-dom';

import ProtectedRoute from './routes/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Halaman penyewa
import DashboardPenyewa from './pages/penyewa/DashboardPenyewa';
import CariLapangan from './pages/penyewa/CariLapangan';
import DetailLapangan from './pages/penyewa/DetailLapangan';
import FormBooking from './pages/penyewa/FormBooking';
import BookingSaya from './pages/penyewa/BookingSaya';
import RiwayatBooking from './pages/penyewa/RiwayatBooking';
import BuktiBooking from './pages/penyewa/BuktiBooking';
import Profil from './pages/penyewa/Profil';

// Halaman admin
import DashboardAdmin from './pages/admin/DashboardAdmin';
import JenisLapangan from './pages/admin/JenisLapangan';
import ManajemenLapangan from './pages/admin/ManajemenLapangan';
import ManajemenTarif from './pages/admin/ManajemenTarif';
import ManajemenPengguna from './pages/admin/ManajemenPengguna';
import DataBooking from './pages/admin/DataBooking';
import RekapPendapatan from './pages/admin/RekapPendapatan';
import ExportLaporan from './pages/admin/ExportLaporan';
import AuditLog from './pages/admin/AuditLog';

// Halaman petugas
import DashboardPetugas from './pages/petugas/DashboardPetugas';
import JadwalLapangan from './pages/petugas/JadwalLapangan';
import DaftarBooking from './pages/petugas/DaftarBooking';
import DetailBookingPetugas from './pages/petugas/DetailBookingPetugas';
import BuatBookingPetugas from './pages/petugas/BuatBookingPetugas';
import KonfirmasiPembayaran from './pages/petugas/KonfirmasiPembayaran';
import RiwayatTransaksi from './pages/petugas/RiwayatTransaksi';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ROUTE PENYEWA */}
      <Route element={<ProtectedRoute role="penyewa" />}>
        <Route path="/penyewa" element={<AppLayout />}>
          <Route index element={<DashboardPenyewa />} />
          <Route path="dashboard" element={<DashboardPenyewa />} />
          <Route path="lapangan" element={<CariLapangan />} />
          <Route path="lapangan/:id" element={<DetailLapangan />} />
          <Route path="lapangan/:id/booking" element={<FormBooking />} />
          <Route path="booking" element={<BookingSaya />} />
          <Route path="riwayat" element={<RiwayatBooking />} />
          <Route path="bukti/:kode" element={<BuktiBooking />} />
          <Route path="profil" element={<Profil />} />
        </Route>
      </Route>

      {/* ROUTE ADMIN */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<AppLayout />}>
          <Route index element={<DashboardAdmin />} />
          <Route path="jenis-lapangan" element={<JenisLapangan />} />
          <Route path="lapangan" element={<ManajemenLapangan />} />
          <Route path="tarif" element={<ManajemenTarif />} />
          <Route path="pengguna" element={<ManajemenPengguna />} />
          <Route path="booking" element={<DataBooking />} />
          <Route path="pendapatan" element={<RekapPendapatan />} />
          <Route path="export" element={<Navigate to="/admin/pendapatan" replace />} />
          <Route path="audit" element={<AuditLog />} />
        </Route>
      </Route>

      {/* ROUTE PETUGAS */}
      <Route element={<ProtectedRoute role="petugas" />}>
        <Route path="/petugas" element={<AppLayout />}>
          <Route index element={<DashboardPetugas />} />
          <Route path="dashboard" element={<DashboardPetugas />} />
          <Route path="jadwal" element={<JadwalLapangan />} />
          <Route path="booking" element={<DaftarBooking />} />
          <Route path="booking/:kode" element={<DetailBookingPetugas />} />
          <Route path="buat-booking" element={<BuatBookingPetugas />} />
          <Route path="konfirmasi" element={<KonfirmasiPembayaran />} />
          <Route path="transaksi" element={<RiwayatTransaksi />} />
        </Route>
      </Route>
    </Routes>
  );
}
