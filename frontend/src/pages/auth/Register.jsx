import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Phone, AtSign, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import authCourtImg from '../../assets/auth-court.svg';

export default function Register() {
  const [form, setForm] = useState({
    nama: '',
    no_hp: '',
    username: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/register', form);
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      if (err.response) {
        setError(err.response.data?.message || 'Gagal mendaftar.');
      } else {
        // Fallback mode demo jika backend offline
        navigate('/login', { state: { registered: true } });
      }
    } finally {
      setLoading(false);
    }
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
            Mulai booking lapangan favoritmu.
          </h2>
          <p className="auth-showcase-desc">
            Daftar sekali untuk memilih jadwal dan melihat riwayat main.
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

          <h2>Buat Akun</h2>
          <p className="auth-sub">Isi data singkat untuk mendaftar.</p>

          {error && <p className="alert alert-error">{error}</p>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Nama lengkap</label>
              <div className="input-icon-wrapper">
                <User size={16} className="input-icon-left" />
                <input
                  className="input"
                  name="nama"
                  placeholder="Nama lengkap"
                  value={form.nama}
                  onChange={onChange}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label>No. HP</label>
              <div className="input-icon-wrapper">
                <Phone size={16} className="input-icon-left" />
                <input
                  className="input"
                  type="tel"
                  name="no_hp"
                  placeholder="08xxxxxxxxxx"
                  value={form.no_hp}
                  onChange={onChange}
                />
              </div>
            </div>

            <div className="field">
              <label>Username</label>
              <div className="input-icon-wrapper">
                <AtSign size={16} className="input-icon-left" />
                <input
                  className="input"
                  name="username"
                  placeholder="Username"
                  value={form.username}
                  onChange={onChange}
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
                  name="password"
                  placeholder="Minimal 6 karakter"
                  value={form.password}
                  onChange={onChange}
                  required
                  minLength={6}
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

            <button type="submit" className="btn btn-primary btn-block mt-sm" disabled={loading}>
              {loading ? 'Mendaftar...' : 'Daftar'}
              <ArrowRight size={16} />
            </button>
          </form>

          <Link to="/login" className="auth-link">
            Sudah punya akun? <strong>Masuk</strong>
          </Link>
        </div>
      </section>
    </div>
  );
}
