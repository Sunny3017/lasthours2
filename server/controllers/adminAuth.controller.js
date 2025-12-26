const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// @desc    Admin Login
// @route   POST /api/admin/login
// @access  Public
exports.loginAdmin = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Validate email & password
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide an email and password' });
        }

        // Check admin email
        if (email !== process.env.ADMIN_EMAIL) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Check admin password
        // We support both hashed (bcrypt) and plain text (for initial setup) in ADMIN_PASSWORD
        const isMatch = await bcrypt.compare(password, process.env.ADMIN_PASSWORD).catch(() => false);
        const isPlainMatch = password === process.env.ADMIN_PASSWORD;

        if (!isMatch && !isPlainMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Create token
        // Use a distinct secret for admin if available, else fallback to JWT_SECRET (but prefer distinct)
        const secret = process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET;
        
        const token = jwt.sign({ role: 'admin' }, secret, {
            expiresIn: process.env.JWT_EXPIRE || '30d'
        });

        const options = {
            expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
            httpOnly: true
        };

        if (process.env.NODE_ENV === 'production') {
            options.secure = true;
        }

        res.status(200)
            .cookie('adminToken', token, options)
            .json({
                success: true,
                token
            });

    } catch (err) {
        next(err);
    }
};

// @desc    Get current admin
// @route   GET /api/admin/me
// @access  Private/Admin
exports.getMe = async (req, res, next) => {
    try {
        res.status(200).json({
            success: true,
            data: {
                email: process.env.ADMIN_EMAIL,
                role: 'admin'
            }
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Admin Logout
// @route   GET /api/admin/logout
// @access  Private/Admin
exports.logout = async (req, res, next) => {
    res.cookie('adminToken', 'none', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });

    res.status(200).json({
        success: true,
        data: {}
    });
};
