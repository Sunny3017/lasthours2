const User = require('../models/User');
const Video = require('../models/Video'); // Add this
const { uploadToCloudinary } = require('../utils/cloudinary');

// @desc    Get user profile
// @route   GET /api/users/:username
// @access  Public
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .populate('followers', 'username avatar')
      .populate('following', 'username avatar');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateUser = async (req, res, next) => {
  try {
    const fieldsToUpdate = {
        bio: req.body.bio,
        socialLinks: req.body.socialLinks
    };

    if (req.file) {
        const result = await uploadToCloudinary(req.file.path, 'lasthours/avatars', 'image');
        fieldsToUpdate.avatar = result.secure_url;
    }

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Follow/Unfollow user
// @route   PUT /api/users/:id/follow
// @access  Private
exports.followUser = async (req, res, next) => {
    try {
        if (req.user.id === req.params.id) {
            return res.status(400).json({ success: false, message: 'You cannot follow yourself' });
        }

        const userToFollow = await User.findById(req.params.id);
        const currentUser = await User.findById(req.user.id);

        if (!userToFollow) {
             return res.status(404).json({ success: false, message: 'User not found' });
        }

        if (userToFollow.followers.includes(req.user.id)) {
            // Unfollow
            await userToFollow.updateOne({ $pull: { followers: req.user.id } });
            await currentUser.updateOne({ $pull: { following: req.params.id } });
            res.status(200).json({ success: true, message: 'User unfollowed' });
        } else {
            // Follow
            await userToFollow.updateOne({ $push: { followers: req.user.id } });
            await currentUser.updateOne({ $push: { following: req.params.id } });
            res.status(200).json({ success: true, message: 'User followed' });
        }

    } catch (err) {
        next(err);
    }
};

// @desc    Get user history
// @route   GET /api/users/history/all
// @access  Private
exports.getHistory = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).populate({
            path: 'history',
            populate: {
                path: 'user',
                select: 'username avatar'
            }
        });

        res.status(200).json({
            success: true,
            count: user.history.length,
            data: user.history
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Add to history
// @route   PUT /api/users/history/:videoId
// @access  Private
exports.addToHistory = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        
        // Remove if already in history (to move to top)
        const index = user.history.indexOf(req.params.videoId);
        if (index > -1) {
            user.history.splice(index, 1);
        }
        
        // Add to front
        user.history.unshift(req.params.videoId);
        
        // Limit history to 50
        if (user.history.length > 50) {
            user.history.pop();
        }

        await user.save();

        res.status(200).json({ success: true, data: user.history });
    } catch (err) {
        next(err);
    }
};

// @desc    Get liked videos
// @route   GET /api/users/liked/all
// @access  Private
exports.getLikedVideos = async (req, res, next) => {
    try {
        const videos = await Video.find({ likes: req.user.id })
            .populate('user', 'username avatar');

        res.status(200).json({
            success: true,
            count: videos.length,
            data: videos
        });
    } catch (err) {
        next(err);
    }
};
