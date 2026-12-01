const jenisModel = require('../models/jenisLapanganModel');

const getAllJenis = async (req, res) => {
    try {
        const data = await jenisModel.getAllJenis();

        res.status(200).json({
            message: 'Data jenis lapangan berhasil diambil',
            data
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Gagal mengambil data jenis lapangan'
        });
    }
};

const createJenis = async (req, res) => {
    try {
        const { nama } = req.body;

        if (!nama || !nama.trim()) {
            return res.status(400).json({
                message: 'Nama jenis lapangan wajib diisi'
            });
        }

        const id = await jenisModel.createJenis(nama.trim());

        res.status(201).json({
            message: 'Jenis lapangan berhasil ditambahkan',
            id
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: error.message || 'Gagal menambah jenis lapangan'
        });
    }
};

const updateJenis = async (req, res) => {
    try {
        const { nama } = req.body;

        if (!nama || !nama.trim()) {
            return res.status(400).json({
                message: 'Nama jenis lapangan wajib diisi'
            });
        }

        const result = await jenisModel.updateJenis(
            req.params.id,
            nama.trim()
        );

        if (result === 0) {
            return res.status(404).json({
                message: 'Jenis lapangan tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Jenis lapangan berhasil diperbarui'
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: error.message || 'Gagal memperbarui jenis lapangan'
        });
    }
};

const deleteJenis = async (req, res) => {
    try {
        const result = await jenisModel.deleteJenis(req.params.id);

        if (result === 0) {
            return res.status(404).json({
                message: 'Jenis lapangan tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Jenis lapangan berhasil dihapus'
        });
    } catch (error) {
        console.error(error);

        res.status(400).json({
            message: error.message || 'Gagal menghapus jenis lapangan'
        });
    }
};

module.exports = {
    getAllJenis,
    createJenis,
    updateJenis,
    deleteJenis
};
