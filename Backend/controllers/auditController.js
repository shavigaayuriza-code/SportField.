const auditModel = require('../models/auditModel');

const getAuditLogs = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
        const search = (req.query.search || '').trim();
        const aksi = (req.query.aksi || '').trim();
        const sortOrder = (req.query.sortOrder || 'DESC').trim();

        const result = await auditModel.getAuditLogs({
            page,
            limit,
            search,
            aksi,
            sortOrder
        });

        res.status(200).json({
            message: 'Data audit log berhasil diambil',
            page,
            limit,
            total: result.total,
            totalPages: result.totalPages,
            data: result.rows
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getAuditLogs
};
