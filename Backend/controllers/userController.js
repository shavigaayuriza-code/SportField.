const userModel = require('../models/userModel');
const bcrypt = require('bcrypt');

const ALLOWED_ROLES = ['penyewa', 'petugas', 'admin'];

const validateUserInput = (body, { requirePassword = false } = {}) => {
    const nama = String(body.nama || '').trim();
    const username = String(body.username || '').trim().toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const role = String(body.role || '').trim();
    const rawHp = body.no_hp === null || body.no_hp === undefined ? '' : String(body.no_hp).trim();
    const no_hp = rawHp === '' ? null : rawHp;

    if (!nama || !username || !role) {
        return { error: 'Nama, username, dan role wajib diisi' };
    }
    if (nama.length > 100) {
        return { error: 'Nama maksimal 100 karakter' };
    }
    if (username.length < 3 || username.length > 50 || !/^[a-z0-9._-]+$/.test(username)) {
        return { error: 'Username harus 3-50 karakter (huruf kecil, angka, titik, underscore, atau strip tanpa spasi)' };
    }
    if (!ALLOWED_ROLES.includes(role)) {
        return { error: 'Role tidak valid' };
    }
    if (no_hp !== null && (no_hp.length > 15 || !/^\+?\d{6,15}$/.test(no_hp))) {
        return { error: 'Nomor HP harus berupa 6-15 digit angka' };
    }
    if (requirePassword) {
        if (!password || password.trim().length < 6) {
            return { error: 'Password wajib diisi minimal 6 karakter' };
        }
    } else if (password && password.trim().length < 6) {
        return { error: 'Password baru minimal 6 karakter' };
    }

    return {
        data: { nama, username, password, role, no_hp }
    };
};

const getAllUsers = async (req, res) => {
    try {
        const data = await userModel.getAllUsers();

        res.status(200).json({
            message: 'Data pengguna berhasil diambil',
            data
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Gagal mengambil data pengguna'
        });
    }
};

const createUser = async (req, res) => {
    try {
        const { error, data } = validateUserInput(req.body, { requirePassword: true });

        if (error) {
            return res.status(400).json({ message: error });
        }

        const existing = await userModel.findByUsername(data.username);

        if (existing) {
            return res.status(409).json({
                message: 'Username sudah digunakan'
            });
        }

        const hashedPassword = await bcrypt.hash(data.password, 10);

        const id = await userModel.createUser({
            nama: data.nama,
            username: data.username,
            password: hashedPassword,
            role: data.role,
            no_hp: data.no_hp
        });

        res.status(201).json({
            message: 'Pengguna berhasil ditambahkan',
            id,
            data: {
                id,
                nama: data.nama,
                username: data.username,
                role: data.role,
                no_hp: data.no_hp
            }
        });
    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Username sudah digunakan'
            });
        }

        res.status(500).json({
            message: error.message || 'Gagal menambah pengguna'
        });
    }
};

const updateUser = async (req, res) => {
    try {
        const { error, data } = validateUserInput(req.body, { requirePassword: false });

        if (error) {
            return res.status(400).json({ message: error });
        }

        const existing = await userModel.findByUsername(data.username, req.params.id);

        if (existing) {
            return res.status(409).json({
                message: 'Username sudah digunakan oleh pengguna lain'
            });
        }

        const updateData = {
            nama: data.nama,
            username: data.username,
            role: data.role,
            no_hp: data.no_hp
        };

        if (data.password && data.password.trim() !== '') {
            updateData.password = await bcrypt.hash(data.password, 10);
        }

        const result = await userModel.updateUser(req.params.id, updateData);

        if (result === 0) {
            return res.status(404).json({
                message: 'Pengguna tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Data pengguna berhasil diperbarui'
        });
    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Username sudah digunakan oleh pengguna lain'
            });
        }

        res.status(500).json({
            message: error.message || 'Gagal memperbarui pengguna'
        });
    }
};

const deleteUser = async (req, res) => {
    try {
        if (Number(req.params.id) === Number(req.user?.id)) {
            return res.status(400).json({
                message: 'Tidak dapat menghapus akun yang sedang login'
            });
        }

        const result = await userModel.deleteUser(req.params.id);

        if (result === 0) {
            return res.status(404).json({
                message: 'Pengguna tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Pengguna berhasil dihapus'
        });
    } catch (error) {
        console.error(error);

        if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.errno === 1451) {
            return res.status(409).json({
                message: 'Pengguna tidak dapat dihapus karena masih memiliki data booking atau riwayat aktivitas'
            });
        }

        res.status(500).json({
            message: error.message || 'Gagal menghapus pengguna'
        });
    }
};

module.exports = {
    getAllUsers,
    createUser,
    updateUser,
    deleteUser
};
