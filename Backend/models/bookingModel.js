const db = require('../config/database');

const timeToMinutes = (time) => {
    const [hour, minute] = time.split(':').map(Number);
    return hour * 60 + minute;
};

const createBooking = async (data) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Ambil data lapangan dan kunci barisnya selama transaksi
        const [fields] = await connection.execute(
            `SELECT * FROM lapangan
             WHERE id = ? AND status = 'aktif'
             FOR UPDATE`,
            [data.lapangan_id]
        );

        if (fields.length === 0) {
            throw new Error('Lapangan tidak ditemukan atau tidak aktif');
        }

        const field = fields[0];

        const start = timeToMinutes(data.jam_mulai);
        const end = timeToMinutes(data.jam_selesai);
        const open = timeToMinutes(field.jam_buka);
        const close = timeToMinutes(field.jam_tutup);

        if (end <= start) {
            throw new Error('Jam selesai harus setelah jam mulai');
        }

        if (start < open || end > close) {
            throw new Error('Jadwal berada di luar jam operasional');
        }

        if (start % 60 !== 0 || end % 60 !== 0) {
            throw new Error('Booking harus menggunakan kelipatan satu jam');
        }

        // Periksa jadwal bentrok
        const [conflicts] = await connection.execute(
            `SELECT id FROM booking
             WHERE lapangan_id = ?
             AND tanggal = ?
             AND status != 'dibatalkan'
             AND jam_mulai < ?
             AND jam_selesai > ?
             LIMIT 1`,
            [
                data.lapangan_id,
                data.tanggal,
                data.jam_selesai,
                data.jam_mulai
            ]
        );

        if (conflicts.length > 0) {
            throw new Error('Jadwal sudah dipesan. Silakan pilih jam lain');
        }

        // Tentukan weekday atau weekend (total harga)
        const [year, month, day] = data.tanggal.split('-').map(Number);
        const dayNumber = new Date(year, month - 1, day).getDay();
        const tipeHari = dayNumber === 0 || dayNumber === 6
            ? 'weekend'
            : 'weekday';

        // Ambil tarif untuk lapangan tersebut
        const [tariffs] = await connection.execute(
            `SELECT pakai_lampu, harga_per_jam
             FROM tarif
             WHERE lapangan_id = ? AND tipe_hari = ?`,
            [data.lapangan_id, tipeHari]
        );

        const tariffMap = {};
        tariffs.forEach((tariff) => {
            tariffMap[tariff.pakai_lampu] = Number(tariff.harga_per_jam);
        });

        if (tariffMap[0] === undefined || tariffMap[1] === undefined) {
            throw new Error('Tarif lapangan belum lengkap');
        }

        // Hitung tarif per jam, termasuk jika melewati jam mulai lampu
        const lampStart = timeToMinutes(field.jam_mulai_lampu);
        let totalBiaya = 0;

        for (let hour = start; hour < end; hour += 60) {
            const pakaiLampu = hour >= lampStart ? 1 : 0;
            totalBiaya += tariffMap[pakaiLampu];
        }

        const durasi = (end - start) / 60;

        // Simpan booking
        const [result] = await connection.execute(
            `INSERT INTO booking
            (user_id, lapangan_id, tanggal, jam_mulai, jam_selesai,
             durasi_jam, total_biaya, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'menunggu_pembayaran')`,
            [
                data.user_id,
                data.lapangan_id,
                data.tanggal,
                data.jam_mulai,
                data.jam_selesai,
                durasi,
                totalBiaya
            ]
        );

        // Catat aktivitas pengguna
        await connection.execute(
            `INSERT INTO audit_log (user_id, aksi, booking_id)
             VALUES (?, ?, ?)`,
            [data.actor_id, 'Membuat booking', result.insertId]
        );

        await connection.commit();

        return {
            id: result.insertId,
            durasi_jam: durasi,
            total_biaya: totalBiaya,
            status: 'menunggu_pembayaran'
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const getBookingList = async (
    user,
    {
        page = 1,
        limit = 10,
        search = '',
        status = '',
        tanggal = '',
        sortBy = 'created_at',
        sortOrder = 'DESC'
    } = {}
) => {
    const offset = (page - 1) * limit;

    const allowedSort = {
        created_at: 'b.created_at',
        tanggal: 'b.tanggal',
        total_biaya: 'b.total_biaya',
        status: 'b.status'
    };
    const sortCol = allowedSort[sortBy] || 'b.created_at';
    const order = String(sortOrder).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const where = [];
    const params = [];

    if (user.role === 'penyewa') {
        where.push('b.user_id = ?');
        params.push(user.id);
    }

    if (search) {
        where.push('(u.nama LIKE ? OR l.nama LIKE ? OR CAST(b.id AS CHAR) LIKE ?)');
        const like = `%${search}%`;
        params.push(like, like, like);
    }

    if (status) {
        where.push('b.status = ?');
        params.push(status);
    }

    if (tanggal) {
        where.push('b.tanggal = ?');
        params.push(tanggal);
    }

    const whereSql = where.length ? ` WHERE ${where.join(' AND ')}` : '';

    const baseFrom = `
        FROM booking b
        JOIN users u ON b.user_id = u.id
        JOIN lapangan l ON b.lapangan_id = l.id
        ${whereSql}
    `;

    const [[{ total }]] = await db.execute(
        `SELECT COUNT(*) AS total ${baseFrom}`,
        params
    );

    const sql = `
        SELECT
            b.id,
            b.user_id,
            u.nama AS nama_penyewa,
            b.lapangan_id,
            l.nama AS nama_lapangan,
            b.tanggal,
            b.jam_mulai,
            b.jam_selesai,
            b.durasi_jam,
            b.total_biaya,
            b.status,
            b.created_at
        ${baseFrom}
        ORDER BY ${sortCol} ${order}
        LIMIT ? OFFSET ?
    `;

    const [rows] = await db.execute(sql, [...params, String(limit), String(offset)]);

    return {
        rows,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit))
    };
};


const getBookingDetail = async (bookingId, user) => {
    let sql = `
        SELECT
            b.id,
            b.user_id,
            u.nama AS nama_penyewa,
            b.lapangan_id,
            l.nama AS nama_lapangan,
            b.tanggal,
            b.jam_mulai,
            b.jam_selesai,
            b.durasi_jam,
            b.total_biaya,
            b.status,
            b.created_at
        FROM booking b
        JOIN users u ON b.user_id = u.id
        JOIN lapangan l ON b.lapangan_id = l.id
        WHERE b.id = ?
    `;

    const params = [bookingId];

    if (user.role === 'penyewa') {
        sql += ' AND b.user_id = ?';
        params.push(user.id);
    }

    const [rows] = await db.execute(sql, params);

    if (rows.length === 0) {
        throw new Error('Booking tidak ditemukan');
    }

    return rows[0];
};


const confirmPayment = async (bookingId, userId) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [bookings] = await connection.execute(
            `SELECT id, status
             FROM booking
             WHERE id = ?
             FOR UPDATE`,
            [bookingId]
        );

        if (bookings.length === 0) {
            throw new Error('Booking tidak ditemukan');
        }

        if (bookings[0].status !== 'menunggu_pembayaran') {
            throw new Error('Booking tidak dapat dikonfirmasi');
        }

        await connection.execute(
            `UPDATE booking
             SET status = 'dibayar'
             WHERE id = ?`,
            [bookingId]
        );

        await connection.execute(
            `INSERT INTO audit_log (user_id, aksi, booking_id)
             VALUES (?, ?, ?)`,
            [userId, 'Mengonfirmasi pembayaran', bookingId]
        );

        await connection.commit();

        return true;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const cancelBooking = async (bookingId, userId, role) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        let sql = `
            SELECT id, user_id, status
            FROM booking
            WHERE id = ?
            FOR UPDATE
        `;

        const [bookings] = await connection.execute(sql, [bookingId]);

        if (bookings.length === 0) {
            throw new Error('Booking tidak ditemukan');
        }

        const booking = bookings[0];

        // Penyewa hanya boleh membatalkan booking miliknya
        if (role === 'penyewa' && booking.status !== 'menunggu_pembayaran') {
            throw new Error('Penyewa hanya dapat membatalkan booking yang menunggu pembayaran');
        }

        if (role === 'petugas' && !['menunggu_pembayaran', 'dibayar'].includes(booking.status)) {
            throw new Error('Booking tidak dapat dibatalkan');
        }

        await connection.execute(
            `UPDATE booking
             SET status = 'dibatalkan'
             WHERE id = ?`,
            [bookingId]
        );

        await connection.execute(
            `INSERT INTO audit_log (user_id, aksi, booking_id)
             VALUES (?, ?, ?)`,
            [userId, 'Membatalkan booking', bookingId]
        );

        await connection.commit();

        return true;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const completeBooking = async (bookingId, userId) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [bookings] = await connection.execute(
            `SELECT id, status
             FROM booking
             WHERE id = ?
             FOR UPDATE`,
            [bookingId]
        );

        if (bookings.length === 0) {
            throw new Error('Booking tidak ditemukan');
        }

        if (bookings[0].status !== 'dibayar') {
            throw new Error(
                'Hanya booking yang sudah dibayar yang dapat diselesaikan'
            );
        }

        await connection.execute(
            `UPDATE booking
             SET status = 'selesai'
             WHERE id = ?`,
            [bookingId]
        );

        await connection.execute(
            `INSERT INTO audit_log (user_id, aksi, booking_id)
             VALUES (?, ?, ?)`,
            [userId, 'Menyelesaikan booking', bookingId]
        );

        await connection.commit();

        return true;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const getBookingReceipt = async (bookingId, user) => {
    let sql = `
        SELECT
            CONCAT('BK-', LPAD(b.id, 5, '0')) AS kode_booking,
            u.nama AS nama_penyewa,
            l.nama AS nama_lapangan,
            j.nama AS jenis_lapangan,
            b.tanggal,
            b.jam_mulai,
            b.jam_selesai,
            b.durasi_jam,
            b.total_biaya,
            b.status,
            b.created_at
        FROM booking b
        JOIN users u ON b.user_id = u.id
        JOIN lapangan l ON b.lapangan_id = l.id
        JOIN jenis_lapangan j ON l.jenis_id = j.id
        WHERE b.id = ?
    `;

    const params = [bookingId];

    if (user.role === 'penyewa') {
        sql += ' AND b.user_id = ?';
        params.push(user.id);
    }

    sql += ' LIMIT 1';

    const [rows] = await db.execute(sql, params);

    if (rows.length === 0) {
        throw new Error('Bukti booking tidak ditemukan');
    }

    return rows[0];
};

const getRevenueRecap = async (tanggal_mulai, tanggal_selesai) => {
    const sql = `
        SELECT
            l.id AS lapangan_id,
            l.nama AS nama_lapangan,
            COUNT(b.id) AS jumlah_booking,
            COALESCE(SUM(b.total_biaya), 0) AS total_pendapatan
        FROM lapangan l
        LEFT JOIN booking b
            ON l.id = b.lapangan_id
            AND b.status IN ('dibayar', 'selesai')
            AND b.tanggal BETWEEN ? AND ?
        GROUP BY l.id, l.nama
        ORDER BY total_pendapatan DESC
    `;

    const [rows] = await db.execute(sql, [
        tanggal_mulai,
        tanggal_selesai
    ]);

    return rows;
};

module.exports = {
    createBooking,
    getBookingList,
    getBookingDetail,
    getBookingReceipt,
    confirmPayment,
    cancelBooking,
    completeBooking,
    getRevenueRecap
};