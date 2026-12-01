import { createContext, useContext, useState } from 'react';
import api from '../api/axios';
import { recordAudit } from '../utils/auditLogger';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sf_user'));
    } catch {
      return null;
    }
  });

  const save = (data, token = null) => {
    setUser(data);
    localStorage.setItem('sf_user', JSON.stringify(data));
    if (token) {
      localStorage.setItem('sf_token', token);
    }
  };

  const login = async (username, password = '', selectedRole = '') => {
    const cleanUser = username.trim();

    try {
      const res = await api.post('/auth/login', {
        username: cleanUser,
        password,
        ...(selectedRole ? { role: selectedRole } : {}),
      });
      const { token, user: apiUser } = res.data;
      if (selectedRole && apiUser.role !== selectedRole) {
        throw new Error('Role yang dipilih tidak sesuai dengan akun ini');
      }
      save(apiUser, token);
      window.dispatchEvent(new Event('sf:auth-changed'));
      recordAudit({
        aktor: `${apiUser.nama} (${apiUser.role})`,
        aksi: 'Login',
        objek: apiUser.username,
        ringkasan: `Masuk sebagai ${apiUser.role}`,
      });
      return apiUser;
    } catch (err) {
      // Jika backend merespons error kredensial (400/401/403) atau role tidak sesuai
      if (err.response) {
        throw new Error(err.response.data?.message || 'Username atau password salah');
      }
      if (err.message && !err.isAxiosError) {
        throw err;
      }

      // Fallback mode demo jika server backend belum dijalankan
      const key = cleanUser.toLowerCase();
      const role = selectedRole || (key === 'admin' || key === 'petugas' ? key : 'penyewa');
      const nama = { admin: 'Administrator', petugas: 'Petugas Lapangan' }[role] || cleanUser;
      const data = {
        nama,
        username: key,
        email: '',
        telepon: '',
        role,
      };
      localStorage.removeItem('sf_token');
      save(data);
      recordAudit({
        aktor: `${data.nama} (${data.role})`,
        aksi: 'Login',
        objek: data.username,
        ringkasan: `Masuk mode demo sebagai ${data.role}`,
      });
      return data;
    }
  };

  const updateUser = (changes) => {
    if (!user) return;
    save({ ...user, ...changes });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('sf_user');
    localStorage.removeItem('sf_token');
    window.dispatchEvent(new Event('sf:auth-changed'));
  };

  return (
    <AuthContext.Provider value={{ user, login, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
