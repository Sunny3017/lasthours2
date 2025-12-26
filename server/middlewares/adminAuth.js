const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.verifyAdmin = async (req, res, next) => {
    let token;

    // Check for token in headers or cookies
    // Note: We look for 'adminToken' in cookies specifically, or standard Bearer
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies.adminToken) {
        token = req.cookies.adminToken;
    }

    // Make sure token exists
    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
    }

    try {
        // Verify token
        const secret = process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET;
        const decoded = jwt.verify(token, secret);

        // Check role
        if (decoded.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized as an admin' });
        }

        // Find or Create Admin User in DB
        let adminUser = await User.findOne({ email: process.env.ADMIN_EMAIL });
        
        if (!adminUser) {
            // Create admin user if it doesn't exist (needed for referencing in videos)
            // We use a dummy password since they auth via env variables
            adminUser = await User.create({
                username: 'Admin',
                email: process.env.ADMIN_EMAIL,
                password: process.env.ADMIN_PASSWORD || 'admin123', // Encrypted by pre-save hook
                role: 'admin',
                isVerified: true
            });
        }

        // Attach DB user to request
        req.user = adminUser;
        // Explicitly set role from token/env to override DB if needed, but DB should match
        req.user.role = 'admin'; 

        next();
    } catch (err) {
        console.error("Admin Auth Error:", err);
        return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
    }
};
