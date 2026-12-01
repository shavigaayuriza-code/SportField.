require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./config/database');

const authRoutes = require('./routes/authRoutes');
const lapanganRoutes = require('./routes/lapanganRoutes');
const jenisLapanganRoutes = require('./routes/jenisLapanganRoutes');
const tarifRoutes = require('./routes/tarifRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const auditRoutes = require('./routes/auditRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// File statis untuk gambar lapangan yang diunggah
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/lapangan', lapanganRoutes);
app.use('/api/jenis-lapangan', jenisLapanganRoutes);
app.use('/api/tarif', tarifRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/users', userRoutes);

// Halaman utama
app.get('/', (req, res) => {
    res.json({
        message: 'API Penyewaan Lapangan Berhasil Berjalan'
    });
});

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        const connection = await db.getConnection();

        console.log('Koneksi database berhasil!');
        connection.release();

        app.listen(PORT, () => {
            console.log(`Server berjalan di http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Koneksi database gagal:', error.message);
    }
}

startServer();
