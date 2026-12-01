
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Token tidak ditemukan. Silakan login terlebih dahulu.'
            });
        }

        // Ambil token dari header Authorization
        const token = authHeader.split(' ')[1];

        // Verifikasi token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        console.log('ISI TOKEN:', decoded);

        req.user = decoded;
        next();

    } catch (error) {
        console.error('Error verifikasi token:', error.message);

        return res.status(401).json({
            message: 'Token tidak valid atau sudah kedaluwarsa'
        });
    }
};

module.exports = verifyToken;
