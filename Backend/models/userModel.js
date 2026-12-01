const db = require('../config/database');

const getAllUsers = async () => {
    const sql = `
        SELECT id, nama, username, role, no_hp
        FROM users
        ORDER BY id ASC
    `;

    const [rows] = await db.execute(sql);
    return rows;
};

const findByUsername = async (username, excludeId = null) => {
    let sql = 'SELECT id FROM users WHERE username = ?';
    const params = [username];

    if (excludeId !== null) {
        sql += ' AND id != ?';
        params.push(excludeId);
    }

    const [rows] = await db.execute(sql, params);
    return rows[0] || null;
};

const createUser = async (data) => {
    const sql = `
        INSERT INTO users (nama, username, password, role, no_hp)
        VALUES (?, ?, ?, ?, ?)
    `;

    const [result] = await db.execute(sql, [
        data.nama,
        data.username,
        data.password,
        data.role,
        data.no_hp
    ]);

    return result.insertId;
};

const updateUser = async (id, data) => {
    let sql;
    let params;

    if (data.password) {
        sql = `
            UPDATE users
            SET nama = ?, username = ?, password = ?, role = ?, no_hp = ?
            WHERE id = ?
        `;
        params = [data.nama, data.username, data.password, data.role, data.no_hp, id];
    } else {
        sql = `
            UPDATE users
            SET nama = ?, username = ?, role = ?, no_hp = ?
            WHERE id = ?
        `;
        params = [data.nama, data.username, data.role, data.no_hp, id];
    }

    const [result] = await db.execute(sql, params);
    return result.affectedRows;
};

const deleteUser = async (id) => {
    const sql = 'DELETE FROM users WHERE id = ?';
    const [result] = await db.execute(sql, [id]);
    return result.affectedRows;
};

module.exports = {
    getAllUsers,
    findByUsername,
    createUser,
    updateUser,
    deleteUser
};
