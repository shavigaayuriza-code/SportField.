const express = require('express');
const router = express.Router();

const lapanganController = require('../controllers/lapanganController');
const verifyToken = require('../middleware/authMiddleware');
const checkRole = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', lapanganController.getAllLapangan);

router.get('/:id', lapanganController.getLapanganById);

router.get('/:id/slots', lapanganController.getBookedSlots);

router.post(
    '/upload',
    verifyToken,
    checkRole('admin'),
    upload.single('gambar'),
    lapanganController.uploadGambar
);

router.post(
    '/',
    verifyToken,
    checkRole('admin'),
    lapanganController.createLapangan
);

router.put(
    '/:id',
    verifyToken,
    checkRole('admin'),
    lapanganController.updateLapangan
);

router.patch(
    '/:id/deactivate',
    verifyToken,
    checkRole('admin'),
    lapanganController.deactivateLapangan
);

router.delete(
    '/:id',
    verifyToken,
    checkRole('admin'),
    lapanganController.deleteLapangan
);

module.exports = router;