require('dotenv').config();

const db = require('./config/database');
const bcrypt = require('bcrypt');

const users = [
    {
        nama: 'Penyewa Pertama',
        username: 'penyewa1',
        password: '123456',
        role: 'penyewa',
        no_hp: '081234567890'
    },
    {
        nama: 'Penyewa Kedua',
        username: 'penyewa2',
        password: '123456',
        role: 'penyewa',
        no_hp: '081234567891'
    },
    {
        nama: 'Petugas Lapangan',
        username: 'petugas',
        password: '123456',
        role: 'petugas',
        no_hp: '081234567892'
    },
    {
        nama: 'Administrator',
        username: 'admin',
        password: '123456',
        role: 'admin',
        no_hp: '081234567893'
    }
];

async function seedUsers() {
    try {
        for (const user of users) {
            const [existing] = await db.execute(
                'SELECT id FROM users WHERE username = ?',
                [user.username]
            );

            if (existing.length > 0) {
                console.log(`Akun ${user.username} sudah tersedia`);
                continue;
            }

            const hashedPassword = await bcrypt.hash(user.password, 10);

            await db.execute(
                `INSERT INTO users
                (nama, username, password, role, no_hp)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    user.nama,
                    user.username,
                    hashedPassword,
                    user.role,
                    user.no_hp
                ]
            );

            console.log(`Akun ${user.username} berhasil dibuat`);
        }

        console.log('Proses pembuatan akun selesai');
    } catch (error) {
        console.error('Gagal membuat akun:', error);
    } finally {
        await db.end();
    }
}

seedUsers();