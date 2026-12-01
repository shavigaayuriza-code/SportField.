
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';

export default function Profil() {
  const { user, updateUser } = useAuth();

  const [form, setForm] = useState({
    nama: user?.nama || '',
    username: user?.username || '',
    email: user?.email || '',
    telepon: user?.telepon || '',
  });

  const [pesan, setPesan] = useState('');

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    setPesan('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.nama.trim() || !form.username.trim()) {
      setPesan('Nama dan username wajib diisi.');
      return;
    }

    updateUser({
      nama: form.nama.trim(),
      email: form.email.trim(),
      telepon: form.telepon.trim(),
    });

    setPesan('Profil berhasil diperbarui.');
  };

  return (
    <>
      <PageHeader
        title="Profil Saya"
        subtitle="Kelola informasi akun kamu."
      />

      <div className="card">
        <h3 className="card-title">Informasi Pengguna</h3>

        {pesan && (
          <div className="info-box info-box-info mt">
            {pesan}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack mt">
          <div className="form-group">
            <label>Nama Lengkap</label>
            <input
              type="text"
              name="nama"
              value={form.nama}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={form.username}
              readOnly
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Nomor Telepon</label>
            <input
              type="tel"
              name="telepon"
              value={form.telepon}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Simpan Perubahan
          </button>
        </form>
      </div>
    </>
  );
}
