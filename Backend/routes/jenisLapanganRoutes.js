const express = require('express');
const router = express.Router();

const jenisController = require('../controllers/jenisLapanganController');
const verifyToken = require('../middleware/authMiddleware');
const checkRole = require('../middleware/roleMiddleware');

router.get('/', jenisController.getAllJenis);

router.post(
    '/',
    verifyToken,
    checkRole('admin'),
    jenisController.createJenis
);

router.put(
    '/:id',
    verifyToken,
    checkRole('admin'),
    jenisController.updateJenis
);

router.delete(
    '/:id',
    verifyToken,
    checkRole('admin'),
    jenisController.deleteJenis
);

module.exports = router;
