import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, Lock, Shield, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import authCourtImg from '../../assets/auth-court.svg';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!role) {
      setError('Silakan pilih role terlebih dahulu.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const user = await login(username, password, role);
      navigate(`/${user.role}`);
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa username dan password.');
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (roleUsername) => {
    setUsername(roleUsername);
    setPassword('123456');
    setError('');
  };

  return (
    <div className="auth-split">
      <section className="auth-showcase">
        <img src={authCourtImg} alt="Arena SportField" className="auth-showcase-img" />
        <div className="auth-brand-row">
          <span className="brand-logo">S</span>
          <div>
            <h1>SportField</h1>
            <small>VENUE BOOKING</small>
          </div>
        </div>

        <div className="auth-showcase-inner">
          <h2 className="auth-showcase-title">
            Pesan lapangan olahraga lebih cepat.
          </h2>
          <p className="auth-showcase-desc">
            Cek jadwal tersedia dan kelola booking dalam satu tempat.
          </p>
        </div>

        <div className="auth-sports-strip">
          <span>Futsal</span>
          <span>·</span>
          <span>Badminton</span>
          <span>·</span>
          <span>Basket</span>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-box">
          <div className="auth-mobile-brand">
            <span className="brand-logo">S</span>
            <strong style={{ fontSize: 18 }}>SportField</strong>
          </div>

          <h2>Masuk</h2>
          <p className="auth-sub">Gunakan akun SportField kamu.</p>

          {location.state?.registered && (
            <p className="alert alert-success">Registrasi berhasil, silakan masuk.</p>
          )}
          {error && <p className="alert alert-error">{error}</p>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Username</label>
              <div className="input-icon-wrapper">
                <User size={16} className="input-icon-left" />
                <input
                  className="input"
                  placeholder="Masukkan username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label>Password</label>
              <div className="input-icon-wrapper">
                <Lock size={16} className="input-icon-left" />
                <input
                  className="input input-has-right"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="input-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="field">
              <label>Role</label>
              <div className="input-icon-wrapper">
                <Shield size={16} className="input-icon-left" />
                <select
                  className="input"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                >
                  <option value="">Pilih role</option>
                  <option value="penyewa">Penyewa</option>
                  <option value="petugas">Petugas</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block mt-sm" disabled={loading}>
              {loading ? 'Memproses...' : 'Masuk'}
              <ArrowRight size={16} />
            </button>
          </form>

          <Link to="/register" className="auth-link">
            Belum punya akun? <strong>Daftar</strong>
          </Link>
        </div>
      </section>
    </div>
  );
}
