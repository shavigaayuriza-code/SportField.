import { createContext, useContext, useEffect, useCallback } from 'react';
import api from '../api/axios';
import usePersistentState from '../hooks/usePersistentState';

const PenggunaContext = createContext(null);

const INITIAL_PENGGUNA = [
  { id: 1, nama: 'Penyewa Pertama', username: 'penyewa1', email: 'penyewa1', role: 'penyewa', no_hp: '081234567890', status: 'aktif' },
  { id: 2, nama: 'Penyewa Kedua', username: 'penyewa2', email: 'penyewa2', role: 'penyewa', no_hp: '081234567891', status: 'aktif' },
  { id: 3, nama: 'Petugas Lapangan', username: 'petugas', email: 'petugas', role: 'petugas', no_hp: '081234567892', status: 'aktif' },
  { id: 4, nama: 'Administrator', username: 'admin', email: 'admin', role: 'admin', no_hp: '081234567893', status: 'aktif' },
];

export function PenggunaProvider({ children }) {
  const [penggunaList, setPenggunaList] = usePersistentState('sf_pengguna', INITIAL_PENGGUNA);

  const syncUsers = useCallback(async () => {
    if (!localStorage.getItem('sf_token')) return;
    try {
      const res = await api.get('/users');
      const rows = (res.data?.data || []).map((u) => ({
        id: u.id,
        nama: u.nama,
        email: u.username,
        username: u.username,
        role: u.role,
        no_hp: u.no_hp || '',
        status: 'aktif',
      }));
      if (rows.length) setPenggunaList(rows);
    } catch {
      // Bukan admin atau backend offline
    }
  }, [setPenggunaList]);

  useEffect(() => {
    syncUsers();
    const onAuth = () => syncUsers();
    window.addEventListener('sf:auth-changed', onAuth);
    return () => window.removeEventListener('sf:auth-changed', onAuth);
  }, [syncUsers]);

  const addPengguna = async (d) => {
    const username = (d.username || d.email || '').trim();
    if (localStorage.getItem('sf_token')) {
      try {
        const res = await api.post('/users', {
          nama: d.nama,
          username,
          password: d.password || '123456',
          role: d.role,
          no_hp: d.no_hp || null,
        });
        const newId = res.data?.id;
        setPenggunaList((p) => [
          ...p,
          {
            ...d,
            username,
            email: username,
            id: newId || (p.length ? Math.max(...p.map((x) => x.id)) + 1 : 1),
          },
        ]);
        return;
      } catch (err) {
        if (err.response) {
          throw new Error(err.response.data?.message || 'Gagal menambah pengguna ke database');
        }
      }
    }
    setPenggunaList((p) => [
      ...p,
      { ...d, username, email: username, id: p.length ? Math.max(...p.map((x) => x.id)) + 1 : 1 },
    ]);
  };

  const updatePengguna = async (id, d) => {
    const username = (d.username || d.email || '').trim();
    if (localStorage.getItem('sf_token')) {
      try {
        await api.put(`/users/${id}`, {
          nama: d.nama,
          username,
          password: d.password || '',
          role: d.role,
          no_hp: d.no_hp || null,
        });
      } catch (err) {
        if (err.response) {
          throw new Error(err.response.data?.message || 'Gagal memperbarui pengguna di database');
        }
      }
    }
    setPenggunaList((p) =>
      p.map((x) => (x.id === id ? { ...x, ...d, username, email: username } : x))
    );
  };

  const deletePengguna = async (id) => {
    if (localStorage.getItem('sf_token')) {
      try {
        await api.delete(`/users/${id}`);
      } catch (err) {
        if (err.response) {
          throw new Error(err.response.data?.message || 'Gagal menghapus pengguna di database');
        }
      }
    }
    setPenggunaList((p) => p.filter((x) => x.id !== id));
  };

  return (
    <PenggunaContext.Provider
      value={{ penggunaList, addPengguna, updatePengguna, deletePengguna, syncUsers }}
    >
      {children}
    </PenggunaContext.Provider>
  );
}

export const usePengguna = () => useContext(PenggunaContext);
