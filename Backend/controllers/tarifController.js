const tarifModel = require('../models/tarifModel');

const getAllTarif = async (req, res) => {
    try {
        const data = await tarifModel.getAllTarif();

        res.status(200).json({
            message: 'Data tarif berhasil diambil',
            data: data
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Gagal mengambil data tarif'
        });
    }
};

const createTarif = async (req, res) => {
    try {
        const {
            lapangan_id,
            tipe_hari,
            pakai_lampu,
            harga_per_jam
        } = req.body;

        if (
            !lapangan_id ||
            !['weekday', 'weekend'].includes(tipe_hari) ||
            ![0, 1].includes(Number(pakai_lampu)) ||
            harga_per_jam === undefined ||
            Number(harga_per_jam) <= 0
        ) {
            return res.status(400).json({
                message: 'Data tarif tidak valid'
            });
        }

        const id = await tarifModel.createTarif({
            lapangan_id,
            tipe_hari,
            pakai_lampu: Number(pakai_lampu),
            harga_per_jam
        });

        res.status(201).json({
            message: 'Tarif berhasil ditambahkan',
            id
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const updateTarif = async (req, res) => {
    try {
        const {
            lapangan_id,
            tipe_hari,
            pakai_lampu,
            harga_per_jam
        } = req.body;

        if (
            !lapangan_id ||
            !['weekday', 'weekend'].includes(tipe_hari) ||
            ![0, 1].includes(Number(pakai_lampu)) ||
            harga_per_jam === undefined ||
            Number(harga_per_jam) <= 0
        ) {
            return res.status(400).json({
                message: 'Data tarif tidak valid'
            });
        }

        const result = await tarifModel.updateTarif(
            req.params.id,
            {
                lapangan_id,
                tipe_hari,
                pakai_lampu: Number(pakai_lampu),
                harga_per_jam
            }
        );

        if (result === 0) {
            return res.status(404).json({
                message: 'Tarif tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Tarif berhasil diperbarui'
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const deleteTarif = async (req, res) => {
    try {
        const result = await tarifModel.deleteTarif(req.params.id);

        if (result === 0) {
            return res.status(404).json({
                message: 'Tarif tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Tarif berhasil dihapus'
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getAllTarif,
    createTarif,
    updateTarif,
    deleteTarif
};