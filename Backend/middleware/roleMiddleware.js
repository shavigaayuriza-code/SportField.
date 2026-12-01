const checkRole = (...allowedRoles) => (req, res, next) => {
    console.log('USER DARI TOKEN:', req.user);
    console.log('ROLE USER:', req.user?.role);
    console.log('ROLE DIIZINKAN:', allowedRoles);

    if (!req.user) {
        return res.status(401).json({
            message: 'Silakan login terlebih dahulu'
        });
    }

    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
            message: 'Anda tidak memiliki akses'
        });
    }

    next();
};

module.exports = checkRole;