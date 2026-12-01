const express = require('express');
const router = express.Router();

const auditController = require('../controllers/auditController');
const verifyToken = require('../middleware/authMiddleware');
const checkRole = require('../middleware/roleMiddleware');

router.get(
    '/',
    verifyToken,
    checkRole('admin'),
    auditController.getAuditLogs
);

module.exports = router;