const db = require('../config/database');

const getAllLapangan = async () => {
    const sql = `
        SELECT
            l.id,
            l.nama,
            l.jenis_id,
            j.nama AS jenis_lapangan,
            l.gambar,
            l.deskripsi,
            l.jam_buka,
            l.jam_tutup,
            l.jam_mulai_lampu,
            l.status
        FROM lapangan l
        JOIN jenis_lapangan j ON l.jenis_id = j.id
        ORDER BY l.id DESC
    `;

    const [rows] = await db.execute(sql);
    return rows;
};

const createLapangan = async (data) => {
    const sql = `
        INSERT INTO lapangan
        (nama, jenis_id, gambar, deskripsi, jam_buka, jam_tutup, jam_mulai_lampu, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'aktif')
    `;

    const [result] = await db.execute(sql, [
        data.nama,
        data.jenis_id,
        data.gambar || null,
        data.deskripsi || null,
        data.jam_buka,
        data.jam_tutup,
        data.jam_mulai_lampu
    ]);

    return result.insertId;
};

const updateLapangan = async (id, data) => {
    const sql = `
        UPDATE lapangan
        SET
            nama = ?,
            jenis_id = ?,
            gambar = ?,
            deskripsi = ?,
            jam_buka = ?,
            jam_tutup = ?,
            jam_mulai_lampu = ?
        WHERE id = ?
    `;

    const [result] = await db.execute(sql, [
        data.nama,
        data.jenis_id,
        data.gambar || null,
        data.deskripsi || null,
        data.jam_buka,
        data.jam_tutup,
        data.jam_mulai_lampu,
        id
    ]);

    return result.affectedRows;
};

const getLapanganById = async (id) => {
    const sql = `
        SELECT
            l.id,
            l.nama,
            l.jenis_id,
            j.nama AS jenis_lapangan,
            l.gambar,
            l.deskripsi,
            l.jam_buka,
            l.jam_tutup,
            l.jam_mulai_lampu,
            l.status
        FROM lapangan l
        JOIN jenis_lapangan j ON l.jenis_id = j.id
        WHERE l.id = ?
    `;

    const [rows] = await db.execute(sql, [id]);
    return rows[0] || null;
};

const getBookedSlots = async (lapanganId, tanggal) => {
    const sql = `
        SELECT jam_mulai, jam_selesai, status
        FROM booking
        WHERE lapangan_id = ?
        AND tanggal = ?
        AND status != 'dibatalkan'
    `;

    const [rows] = await db.execute(sql, [lapanganId, tanggal]);
    return rows;
};

const deactivateLapangan = async (id) => {
    const sql = `
        UPDATE lapangan
        SET status = 'nonaktif'
        WHERE id = ?
    `;

    const [result] = await db.execute(sql, [id]);

    return result.affectedRows;
};

const deleteLapangan = async (id) => {
    const [used] = await db.execute(
        'SELECT id FROM booking WHERE lapangan_id = ? LIMIT 1',
        [id]
    );

    if (used.length > 0) {
        throw new Error('Lapangan tidak bisa dihapus karena sudah memiliki riwayat booking.');
    }

    await db.execute('DELETE FROM tarif WHERE lapangan_id = ?', [id]);
    const [result] = await db.execute('DELETE FROM lapangan WHERE id = ?', [id]);
    return result.affectedRows;
};

module.exports = {
    getAllLapangan,
    getLapanganById,
    getBookedSlots,
    createLapangan,
    updateLapangan,
    deactivateLapangan,
    deleteLapangan
};