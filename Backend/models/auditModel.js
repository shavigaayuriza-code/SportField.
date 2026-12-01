const db = require('../config/database');

const getAuditLogs = async ({
    page = 1,
    limit = 10,
    search = '',
    aksi = '',
    sortOrder = 'DESC'
} = {}) => {
    const offset = (page - 1) * limit;
    const order = String(sortOrder).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const where = [];
    const params = [];

    if (search) {
        where.push('(u.nama LIKE ? OR a.aksi LIKE ? OR l.nama LIKE ?)');
        const like = `%${search}%`;
        params.push(like, like, like);
    }

    if (aksi) {
        where.push('a.aksi LIKE ?');
        params.push(`%${aksi}%`);
    }

    const whereSql = where.length ? ` WHERE ${where.join(' AND ')}` : '';

    const baseFrom = `
        FROM audit_log a
        JOIN users u ON a.user_id = u.id
        LEFT JOIN booking b ON a.booking_id = b.id
        LEFT JOIN lapangan l ON b.lapangan_id = l.id
        ${whereSql}
    `;

    const [[{ total }]] = await db.execute(
        `SELECT COUNT(*) AS total ${baseFrom}`,
        params
    );

    const sql = `
        SELECT
            a.id,
            u.nama AS nama_pengguna,
            u.role,
            a.aksi,
            a.booking_id,
            l.nama AS nama_lapangan,
            a.waktu
        ${baseFrom}
        ORDER BY a.waktu ${order}
        LIMIT ? OFFSET ?
    `;

    const [rows] = await db.execute(sql, [...params, String(limit), String(offset)]);

    return {
        rows,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit))
    };
};

module.exports = {
    getAuditLogs
};
