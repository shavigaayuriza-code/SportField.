const db = require('../config/database');

const getAllJenis = async () => {
    const sql = 'SELECT * FROM jenis_lapangan ORDER BY id ASC';
    const [rows] = await db.execute(sql);
    return rows;
};

const createJenis = async (nama) => {
    const sql = 'INSERT INTO jenis_lapangan (nama) VALUES (?)';
    const [result] = await db.execute(sql, [nama]);
    return result.insertId;
};

const updateJenis = async (id, nama) => {
    const sql = 'UPDATE jenis_lapangan SET nama = ? WHERE id = ?';
    const [result] = await db.execute(sql, [nama, id]);
    return result.affectedRows;
};

const deleteJenis = async (id) => {
    const [used] = await db.execute(
        'SELECT id FROM lapangan WHERE jenis_id = ? LIMIT 1',
        [id]
    );

    if (used.length > 0) {
        throw new Error('Jenis masih digunakan oleh lapangan. Pindahkan lapangan ke jenis lain terlebih dahulu.');
    }

    const sql = 'DELETE FROM jenis_lapangan WHERE id = ?';
    const [result] = await db.execute(sql, [id]);
    return result.affectedRows;
};

module.exports = {
    getAllJenis,
    createJenis,
    updateJenis,
    deleteJenis
};
