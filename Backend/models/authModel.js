
const db = require('../config/database');

const register = async (data) => {
    const sql = `
        INSERT INTO users (nama, username, password, role, no_hp)
        VALUES (?, ?, ?, ?, ?)
    `;

    return await db.execute(sql, [
        data.nama,
        data.username,
        data.password,
        'penyewa',
        data.no_hp
    ]);
};

const findByUsername = async (username) => {
    const sql = 'SELECT * FROM users WHERE username = ?';
    const [rows] = await db.execute(sql, [username]);

    return rows[0];
};

module.exports = {
    register,
    findByUsername
};
