import {
  LayoutDashboard, CalendarCheck, History, User,
  CalendarDays, ListChecks, Plus, BadgeCheck, Receipt,
  MapPin, Layers, Tag, Users, ClipboardList, TrendingUp,
  FileSpreadsheet, ScrollText,
} from 'lucide-react';

export const menus = {
  penyewa: {
    label: 'PENYEWA',
    items: [
      { label: 'Dashboard', to: '/penyewa', icon: LayoutDashboard, end: true },
      { label: 'Daftar Lapangan', to: '/penyewa/lapangan', icon: MapPin },
      { label: 'Booking Saya', to: '/penyewa/booking', icon: CalendarCheck },
      { label: 'Riwayat Booking', to: '/penyewa/riwayat', icon: History },
      { label: 'Profil', to: '/penyewa/profil', icon: User },
    ],
  },
  petugas: {
    label: 'PETUGAS',
    items: [
      { label: 'Dashboard', to: '/petugas', icon: LayoutDashboard, end: true },
      { label: 'Jadwal Lapangan', to: '/petugas/jadwal', icon: CalendarDays },
      { label: 'Daftar Booking', to: '/petugas/booking', icon: ListChecks },
      { label: 'Buat Booking', to: '/petugas/buat-booking', icon: Plus },
      { label: 'Konfirmasi Pembayaran', to: '/petugas/konfirmasi', icon: BadgeCheck },
      { label: 'Riwayat Transaksi', to: '/petugas/transaksi', icon: Receipt },
    ],
  },
  admin: {
    label: 'ADMIN',
    items: [
      { label: 'Dashboard Statistik', to: '/admin', icon: LayoutDashboard, end: true },
      { label: 'Jenis Lapangan', to: '/admin/jenis-lapangan', icon: Layers },
      { label: 'Manajemen Lapangan', to: '/admin/lapangan', icon: MapPin },
      { label: 'Manajemen Tarif', to: '/admin/tarif', icon: Tag },
      { label: 'Manajemen Pengguna', to: '/admin/pengguna', icon: Users },
      { label: 'Rekap Pendapatan', to: '/admin/pendapatan', icon: TrendingUp },
      { label: 'Data Booking', to: '/admin/booking', icon: ClipboardList },
      { label: 'Audit Log', to: '/admin/audit', icon: ScrollText },
    ],
  },
};
