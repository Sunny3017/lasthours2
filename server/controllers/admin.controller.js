const Video = require('../models/Video');
const User = require('../models/User');

// @desc    Get pending videos
// @route   GET /api/admin/videos/pending
// @access  Private/Admin
exports.getPendingVideos = async (req, res, next) => {
    try {
        const videos = await Video.find({ status: 'pending' }).populate('user', 'username email');

        res.status(200).json({
            success: true,
            count: videos.length,
            data: videos
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Get all videos (approved, pending, rejected)
// @route   GET /api/admin/videos
// @access  Private/Admin
exports.getAllVideos = async (req, res, next) => {
    try {
        const videos = await Video.find()
            .populate('user', 'username email')
            .sort('-createdAt');

        res.status(200).json({
            success: true,
            count: videos.length,
            data: videos
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Delete any video
// @route   DELETE /api/admin/videos/:id
// @access  Private/Admin
exports.deleteVideo = async (req, res, next) => {
    try {
        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }

        await video.deleteOne();

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Approve video
// @route   PUT /api/admin/videos/:id/approve
// @access  Private/Admin
exports.approveVideo = async (req, res, next) => {
    try {
        const video = await Video.findByIdAndUpdate(req.params.id, { status: 'approved' }, { new: true });

        if (!video) {
             return res.status(404).json({ success: false, message: 'Video not found' });
        }

        res.status(200).json({
            success: true,
            data: video
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Reject video
// @route   PUT /api/admin/videos/:id/reject
// @access  Private/Admin
exports.rejectVideo = async (req, res, next) => {
    try {
        const video = await Video.findByIdAndUpdate(req.params.id, { status: 'rejected' }, { new: true });

        if (!video) {
             return res.status(404).json({ success: false, message: 'Video not found' });
        }

        res.status(200).json({
            success: true,
            data: video
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = async (req, res, next) => {
    try {
        const users = await User.find().sort('-createdAt');
        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        await user.deleteOne();
        // Optionally delete all user's videos
        await Video.deleteMany({ user: req.params.id });

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Get Admin Analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
exports.getAnalytics = async (req, res, next) => {
    try {
        // Total Stats
        const totalUsers = await User.countDocuments();
        const totalVideos = await Video.countDocuments();
        const pendingVideos = await Video.countDocuments({ status: 'pending' });
        
        // Aggregation for Views and Likes
        const videoStats = await Video.aggregate([
            {
                $group: {
                    _id: null,
                    totalViews: { $sum: "$views" },
                    // Likes is an array, so size of array
                    // But if we just want total likes across platform, we need to unwind or project size
                    // Let's iterate all videos or use project first
                }
            }
        ]);
        
        // For likes, since it's an array of ObjectIds in each video
        const likeStats = await Video.aggregate([
            {
                $project: {
                    likesCount: { $size: "$likes" }
                }
            },
            {
                $group: {
                    _id: null,
                    totalLikes: { $sum: "$likesCount" }
                }
            }
        ]);

        const totalViews = videoStats.length > 0 ? videoStats[0].totalViews : 0;
        const totalLikes = likeStats.length > 0 ? likeStats[0].totalLikes : 0;

        // Recent Activity (Last 5 users, Last 5 videos)
        const recentUsers = await User.find().sort('-createdAt').limit(5);
        const recentVideos = await Video.find().sort('-createdAt').limit(5).populate('user', 'username');

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalVideos,
                pendingVideos,
                totalViews,
                totalLikes,
                recentUsers,
                recentVideos
            }
        });
    } catch (err) {
        next(err);
    }
};

const Settings = require('../models/Settings');

exports.getOtpSettings = async (req, res, next) => {
    try {
        let settings = await Settings.findOne();
        if (!settings) {
            settings = await Settings.create({});
        }
        res.status(200).json({ success: true, data: settings });
    } catch (err) {
        next(err);
    }
};

exports.updateOtpSettings = async (req, res, next) => {
    try {
        const { otpRegistrationEnabled, otpForgotEnabled, otpSuspiciousEnabled } = req.body;
        let settings = await Settings.findOne();
        if (!settings) {
            settings = await Settings.create({});
        }
        settings.otpRegistrationEnabled = Boolean(otpRegistrationEnabled);
        settings.otpForgotEnabled = Boolean(otpForgotEnabled);
        settings.otpSuspiciousEnabled = Boolean(otpSuspiciousEnabled);
        settings.updatedAt = Date.now();
        await settings.save();
        res.status(200).json({ success: true, data: settings });
    } catch (err) {
        next(err);
    }
};
