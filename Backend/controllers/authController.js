
const authModel = require('../models/authModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// REGISTRASI PENYEWA
const register = async (req, res) => {
    try {
        const { nama, username, password, no_hp } = req.body;

        if (!nama || !username || !password) {
            return res.status(400).json({
                message: 'Nama, username, dan password wajib diisi'
            });
        }

        const existingUser = await authModel.findByUsername(username);

        if (existingUser) {
            return res.status(409).json({
                message: 'Username sudah digunakan'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await authModel.register({
            nama,
            username,
            password: hashedPassword,
            no_hp
        });

        res.status(201).json({
            message: 'Registrasi berhasil'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Terjadi kesalahan pada server'
        });
    }
};

// LOGIN
const login = async (req, res) => {
    try {
        const { username, password, role } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                message: 'Username dan password wajib diisi'
            });
        }

        const user = await authModel.findByUsername(username);

        if (!user) {
            return res.status(401).json({
                message: 'Username atau password salah'
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: 'Username atau password salah'
            });
        }

        if (role && user.role !== role) {
            return res.status(403).json({
                message: 'Role yang dipilih tidak sesuai dengan akun ini'
            });
        }

        const token = jwt.sign(
    {
        id: user.id,
        role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
);

        res.json({
            message: 'Login berhasil',
            token,
            user: {
                id: user.id,
                nama: user.nama,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Terjadi kesalahan pada server'
        });
    }
};

module.exports = {
    register,
    login
};
