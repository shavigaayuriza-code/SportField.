import { useLocation } from 'react-router-dom';
import { menus } from '../config/menus';
import { useAuth } from '../context/AuthContext';

export default function Placeholder() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const item = menus[user.role].items.find((i) => i.to === pathname);

  return (
    <>
      <div className="page-head">
        <h2>{item?.label ?? 'Halaman'}</h2>
        <p>Halaman ini akan dibuat di langkah berikutnya.</p>
      </div>
      <div className="card">Konten {item?.label} segera hadir.</div>
    </>
  );
}