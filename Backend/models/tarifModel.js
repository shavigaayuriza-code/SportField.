const db = require('../config/database');

const getAllTarif = async () => {
    const sql = `
        SELECT
            t.id,
            t.lapangan_id,
            l.nama AS nama_lapangan,
            t.tipe_hari,
            t.pakai_lampu,
            t.harga_per_jam
        FROM tarif t
        JOIN lapangan l ON t.lapangan_id = l.id
        ORDER BY l.id ASC
    `;

    const [rows] = await db.execute(sql);
    return rows;
};

const createTarif = async (data) => {
    const sql = `
        INSERT INTO tarif
        (lapangan_id, tipe_hari, pakai_lampu, harga_per_jam)
        VALUES (?, ?, ?, ?)
    `;

    const [result] = await db.execute(sql, [
        data.lapangan_id,
        data.tipe_hari,
        data.pakai_lampu,
        data.harga_per_jam
    ]);

    return result.insertId;
};

const updateTarif = async (id, data) => {
    const sql = `
        UPDATE tarif
        SET
            lapangan_id = ?,
            tipe_hari = ?,
            pakai_lampu = ?,
            harga_per_jam = ?
        WHERE id = ?
    `;

    const [result] = await db.execute(sql, [
        data.lapangan_id,
        data.tipe_hari,
        data.pakai_lampu,
        data.harga_per_jam,
        id
    ]);

    return result.affectedRows;
};

const deleteTarif = async (id) => {
    const [result] = await db.execute('DELETE FROM tarif WHERE id = ?', [id]);
    return result.affectedRows;
};

module.exports = {
    getAllTarif,
    createTarif,
    updateTarif,
    deleteTarif
};