const bookingModel = require('../models/bookingModel');

const createBooking = async (req, res) => {
    try {
        const { lapangan_id, tanggal, jam_mulai, jam_selesai } = req.body;

        if (!lapangan_id || !tanggal || !jam_mulai || !jam_selesai) {
            return res.status(400).json({
                message: 'Semua data booking wajib diisi'
            });
        }

        // Penyewa membuat booking untuk dirinya sendiri.
        // Petugas dapat memilih penyewa melalui user_id.
        let userId = req.user.id;

        if (req.user.role === 'petugas') {
            userId = req.body.user_id;

            if (!userId) {
                return res.status(400).json({
                    message: 'ID penyewa wajib diisi oleh petugas'
                });
            }
        }

        const result = await bookingModel.createBooking({
            user_id: userId,
            actor_id: req.user.id,
            lapangan_id,
            tanggal,
            jam_mulai,
            jam_selesai
        });

        res.status(201).json({
            message: 'Booking berhasil dibuat',
            data: result
        });
    } catch (error) {
        console.error(error);

        res.status(400).json({
            message: error.message || 'Gagal membuat booking'
        });
    }
};

const getBookingList = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit) || 10)
        );
        const search = (req.query.search || '').trim();
        const status = (req.query.status || '').trim();
        const tanggal = (req.query.tanggal || '').trim();
        const sortBy = (req.query.sortBy || 'created_at').trim();
        const sortOrder = (req.query.sortOrder || 'DESC').trim();

        const result = await bookingModel.getBookingList(req.user, {
            page,
            limit,
            search,
            status,
            tanggal,
            sortBy,
            sortOrder
        });

        res.status(200).json({
            message: 'Data booking berhasil diambil',
            page,
            limit,
            total: result.total,
            totalPages: result.totalPages,
            data: result.rows
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Gagal mengambil data booking'
        });
    }
};


const getBookingDetail = async (req, res) => {
    try {
        const bookingId = req.params.id;

        const data = await bookingModel.getBookingDetail(
            bookingId,
            req.user
        );

        res.status(200).json({
            message: 'Detail booking berhasil diambil',
            data
        });
    } catch (error) {
        console.error(error);

        res.status(404).json({
            message: error.message || 'Gagal mengambil detail booking'
        });
    }
};


const confirmPayment = async (req, res) => {
    try {
        const bookingId = req.params.id;

        await bookingModel.confirmPayment(
            bookingId,
            req.user.id
        );

        res.status(200).json({
            message: 'Pembayaran berhasil dikonfirmasi'
        });
    } catch (error) {
        console.error(error);

        res.status(400).json({
            message: error.message || 'Gagal mengonfirmasi pembayaran'
        });
    }
};

const cancelBooking = async (req, res) => {
    try {
        const bookingId = req.params.id;

        await bookingModel.cancelBooking(
            bookingId,
            req.user.id,
            req.user.role
        );

        res.status(200).json({
            message: 'Booking berhasil dibatalkan'
        });
    } catch (error) {
        console.error(error);

        res.status(400).json({
            message: error.message || 'Gagal membatalkan booking'
        });
    }
};

const completeBooking = async (req, res) => {
    try {
        const bookingId = req.params.id;

        await bookingModel.completeBooking(
            bookingId,
            req.user.id
        );

        res.status(200).json({
            message: 'Booking berhasil diselesaikan'
        });
    } catch (error) {
        console.error(error);

        res.status(400).json({
            message: error.message || 'Gagal menyelesaikan booking'
        });
    }
};

const getBookingReceipt = async (req, res) => {
    try {
        const data = await bookingModel.getBookingReceipt(
            req.params.id,
            req.user
        );

        res.status(200).json({
            message: 'Bukti booking berhasil diambil',
            data
        });
    } catch (error) {
        res.status(404).json({
            message: error.message
        });
    }
};

const getRevenueRecap = async (req, res) => {
    try {
        const { tanggal_mulai, tanggal_selesai } = req.query;

        if (!tanggal_mulai || !tanggal_selesai) {
            return res.status(400).json({
                message: 'Tanggal mulai dan tanggal selesai wajib diisi'
            });
        }

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(tanggal_mulai) ||
            !/^\d{4}-\d{2}-\d{2}$/.test(tanggal_selesai) ||
            tanggal_mulai > tanggal_selesai
        ) {
            return res.status(400).json({
                message: 'Rentang tanggal tidak valid'
            });
        }

        const data = await bookingModel.getRevenueRecap(
            tanggal_mulai,
            tanggal_selesai
        );

        res.status(200).json({
            message: 'Rekap pendapatan berhasil diambil',
            tanggal_mulai,
            tanggal_selesai,
            data
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createBooking,
    getBookingList,
    getBookingDetail,
    getBookingReceipt,
    confirmPayment,
    cancelBooking,
    completeBooking,
    getRevenueRecap
};
