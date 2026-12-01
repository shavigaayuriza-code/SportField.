import { NavLink } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { menus } from '../../config/menus';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar() {
  const { user, logout } = useAuth();

  const menu = menus[user?.role];

  if (!menu) {
    return null;
  }

  const nama = user?.nama || 'Pengguna';
  const inisial = nama.charAt(0).toUpperCase();

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-logo">S</span>
        <div>
          <h1>SportField</h1>
          <small>PENYEWAAN LAPANGAN</small>
        </div>
      </div>

      <p className="nav-label">{menu.label}</p>

      <nav>
        {menu.items.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              'nav-item' + (isActive ? ' active' : '')
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="avatar">{inisial}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{nama}</div>
            <div className="sidebar-user-role">{user?.role}</div>
          </div>
        </div>

        <button type="button" className="nav-item nav-item-danger" onClick={logout}>
          <LogOut size={18} /> Keluar
        </button>
      </div>
    </aside>
  );
}
