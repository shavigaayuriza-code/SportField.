import { useAuth } from '../../context/AuthContext';

const roleLabel = {
  penyewa: 'Penyewa',
  petugas: 'Petugas',
  admin: 'Admin',
};

export default function Topbar() {
  const { user } = useAuth();

  const nama = user?.nama || 'Pengguna';
  const role = user?.role || 'penyewa';
  const inisial = nama.charAt(0).toUpperCase();

  return (
    <header className="topbar">
      <span className="breadcrumb">
        SportField / {roleLabel[role] || 'Pengguna'}
      </span>

      <div className="topbar-right">
        <div className="user-chip">
          <div className="avatar">{inisial}</div>
          <span>{nama}</span>
          <span className="badge badge-success">{roleLabel[role] || 'Pengguna'}</span>
        </div>
      </div>
    </header>
  );
}
