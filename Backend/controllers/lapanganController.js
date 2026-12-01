const lapanganModel = require('../models/lapanganModel');

const getAllLapangan = async (req, res) => {
    try {
        const data = await lapanganModel.getAllLapangan();

        res.status(200).json({
            message: 'Data lapangan berhasil diambil',
            data: data
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Gagal mengambil data lapangan'
        });
    }
};

const createLapangan = async (req, res) => {
    try {
        const {
            nama,
            jenis_id,
            gambar,
            deskripsi,
            jam_buka,
            jam_tutup,
            jam_mulai_lampu
        } = req.body;

        if (!nama || !jenis_id || !jam_buka || !jam_tutup || !jam_mulai_lampu) {
            return res.status(400).json({
                message: 'Semua data lapangan wajib diisi'
            });
        }

        const id = await lapanganModel.createLapangan({
            nama,
            jenis_id,
            gambar,
            deskripsi,
            jam_buka,
            jam_tutup,
            jam_mulai_lampu
        });

        res.status(201).json({
            message: 'Lapangan berhasil ditambahkan',
            id
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const updateLapangan = async (req, res) => {
    try {
        const {
            nama,
            jenis_id,
            gambar,
            deskripsi,
            jam_buka,
            jam_tutup,
            jam_mulai_lampu
        } = req.body;

        if (!nama || !jenis_id || !jam_buka || !jam_tutup || !jam_mulai_lampu) {
            return res.status(400).json({
                message: 'Semua data lapangan wajib diisi'
            });
        }

        const result = await lapanganModel.updateLapangan(
            req.params.id,
            {
                nama,
                jenis_id,
                gambar,
                deskripsi,
                jam_buka,
                jam_tutup,
                jam_mulai_lampu
            }
        );

        if (result === 0) {
            return res.status(404).json({
                message: 'Lapangan tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Data lapangan berhasil diperbarui'
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getLapanganById = async (req, res) => {
    try {
        const data = await lapanganModel.getLapanganById(req.params.id);

        if (!data) {
            return res.status(404).json({
                message: 'Lapangan tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Detail lapangan berhasil diambil',
            data
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Gagal mengambil detail lapangan'
        });
    }
};

const getBookedSlots = async (req, res) => {
    try {
        const { tanggal } = req.query;

        if (!tanggal) {
            return res.status(400).json({
                message: 'Parameter tanggal wajib diisi'
            });
        }

        const data = await lapanganModel.getBookedSlots(
            req.params.id,
            tanggal
        );

        res.status(200).json({
            message: 'Data slot berhasil diambil',
            data
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Gagal mengambil data slot'
        });
    }
};

const deactivateLapangan = async (req, res) => {
    try {
        const result = await lapanganModel.deactivateLapangan(
            req.params.id
        );

        if (result === 0) {
            return res.status(404).json({
                message: 'Lapangan tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Lapangan berhasil dinonaktifkan'
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const uploadGambar = (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            message: 'File gambar wajib diunggah'
        });
    }

    res.status(200).json({
        message: 'Gambar berhasil diunggah',
        url: `/uploads/${req.file.filename}`
    });
};

const deleteLapangan = async (req, res) => {
    try {
        const result = await lapanganModel.deleteLapangan(req.params.id);

        if (result === 0) {
            return res.status(404).json({
                message: 'Lapangan tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Lapangan berhasil dihapus'
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

module.exports = {
    getAllLapangan,
    getLapanganById,
    getBookedSlots,
    createLapangan,
    updateLapangan,
    deactivateLapangan,
    deleteLapangan,
    uploadGambar
};
