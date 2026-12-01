
const express = require('express');
const router = express.Router();

const bookingController = require('../controllers/bookingController');
const verifyToken = require('../middleware/authMiddleware');
const checkRole = require('../middleware/roleMiddleware');

router.post(
    '/',
    verifyToken,
    checkRole('penyewa', 'petugas'),
    bookingController.createBooking
);

router.get(
    '/',
    verifyToken,
    checkRole('penyewa', 'petugas', 'admin'),
    bookingController.getBookingList
);

router.get(
    '/revenue',
    verifyToken,
    checkRole('admin'),
    bookingController.getRevenueRecap
);

router.get(
    '/:id',
    verifyToken,
    checkRole('penyewa', 'petugas'),
    bookingController.getBookingDetail
);

router.patch(
    '/:id/confirm-payment',
    verifyToken,
    checkRole('petugas'),
    bookingController.confirmPayment
);

router.patch(
    '/:id/cancel',
    verifyToken,
    checkRole('penyewa', 'petugas'),
    bookingController.cancelBooking
);

router.patch(
    '/:id/complete',
    verifyToken,
    checkRole('petugas'),
    bookingController.completeBooking
);

router.get(
    '/:id/receipt',
    verifyToken,
    checkRole('penyewa', 'petugas'),
    bookingController.getBookingReceipt
);

module.exports = router;
