const express = require('express');
const router = express.Router();

const tarifController = require('../controllers/tarifController');
const verifyToken = require('../middleware/authMiddleware');
const checkRole = require('../middleware/roleMiddleware');

router.get('/', tarifController.getAllTarif);

router.post(
    '/',
    verifyToken,
    checkRole('admin'),
    tarifController.createTarif
);

router.put(
    '/:id',
    verifyToken,
    checkRole('admin'),
    tarifController.updateTarif
);

router.delete(
    '/:id',
    verifyToken,
    checkRole('admin'),
    tarifController.deleteTarif
);

module.exports = router;