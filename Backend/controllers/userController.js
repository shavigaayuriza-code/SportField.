const userModel = require('../models/userModel');
const bcrypt = require('bcrypt');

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
        const { nama, username, password, role, no_hp } = req.body;

        if (!nama || !username || !password || !role) {
            return res.status(400).json({
                message: 'Nama, username, password, dan role wajib diisi'
            });
        }

        if (!['penyewa', 'petugas', 'admin'].includes(role)) {
            return res.status(400).json({
                message: 'Role tidak valid'
            });
        }

        const existing = await userModel.findByUsername(username);

        if (existing) {
            return res.status(409).json({
                message: 'Username sudah digunakan'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const id = await userModel.createUser({
            nama,
            username,
            password: hashedPassword,
            role,
            no_hp: no_hp || null
        });

        res.status(201).json({
            message: 'Pengguna berhasil ditambahkan',
            id
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: error.message || 'Gagal menambah pengguna'
        });
    }
};

const updateUser = async (req, res) => {
    try {
        const { nama, username, password, role, no_hp } = req.body;

        if (!nama || !username || !role) {
            return res.status(400).json({
                message: 'Nama, username, dan role wajib diisi'
            });
        }

        if (!['penyewa', 'petugas', 'admin'].includes(role)) {
            return res.status(400).json({
                message: 'Role tidak valid'
            });
        }

        const updateData = {
            nama,
            username,
            role,
            no_hp: no_hp || null
        };

        if (password && password.trim() !== '') {
            updateData.password = await bcrypt.hash(password, 10);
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

        res.status(500).json({
            message: error.message || 'Gagal memperbarui pengguna'
        });
    }
};

const deleteUser = async (req, res) => {
    try {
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
