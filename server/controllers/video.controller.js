const Video = require('../models/Video');
const User = require('../models/User'); // Import User model
const { uploadToCloudinary } = require('../utils/cloudinary');

// @desc    Get all videos
// @route   GET /api/videos
// @access  Public
exports.getVideos = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;
    const skip = (page - 1) * limit;

    const baseFilter = { status: 'approved' };

    // Additional filters (e.g., category)
    const reqQuery = { ...req.query };
    const removeFields = ['select', 'sort', 'page', 'limit', 'search'];
    removeFields.forEach(param => delete reqQuery[param]);
    Object.assign(baseFilter, reqQuery);

    // Priority search handling
    let results = [];
    if (req.query.search) {
      const q = req.query.search.trim();
      const regex = new RegExp(q, 'i');

      const byTitle = await Video.find({ ...baseFilter, title: { $regex: regex } })
        .populate('user', 'username avatar')
        .sort('-createdAt')
        .limit(limit * 3);

      const byCategory = await Video.find({ ...baseFilter, category: { $regex: regex } })
        .populate('user', 'username avatar')
        .sort('-createdAt')
        .limit(limit * 3);

      const byTags = await Video.find({ ...baseFilter, tags: { $in: [regex] } })
        .populate('user', 'username avatar')
        .sort('-createdAt')
        .limit(limit * 3);

      const byDescription = await Video.find({ ...baseFilter, description: { $regex: regex } })
        .populate('user', 'username avatar')
        .sort('-createdAt')
        .limit(limit * 3);

      const seen = new Set();
      const pushUnique = (arr) => {
        for (const v of arr) {
          const id = v._id.toString();
          if (!seen.has(id)) {
            seen.add(id);
            results.push(v);
          }
        }
      };
      // Priority order
      pushUnique(byTitle);
      pushUnique(byCategory);
      pushUnique(byTags);
      pushUnique(byDescription);
    } else {
      results = await Video.find(baseFilter)
        .populate('user', 'username avatar')
        .sort('-createdAt');
    }

    const total = results.length;
    const paged = results.slice(skip, skip + limit);

    res.status(200).json({
      success: true,
      count: paged.length,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
      data: paged
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single video
// @route   GET /api/videos/:id
// @access  Public
exports.getVideo = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id).populate('user', 'username avatar followers');

    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    // Increment views
    video.views += 1;
    await video.save();
    
    res.status(200).json({
      success: true,
      data: video
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Upload video
// @route   POST /api/videos
// @access  Private
exports.createVideo = async (req, res, next) => {
    try {
        if (!req.files || !req.files.video || !req.files.thumbnail) {
            return res.status(400).json({ success: false, message: 'Please upload both video and thumbnail' });
        }

        const videoFile = req.files.video[0];
        const thumbnailFile = req.files.thumbnail[0];

        // Upload to Cloudinary
        const videoResult = await uploadToCloudinary(videoFile, 'videos', 'video');
        const thumbnailResult = await uploadToCloudinary(thumbnailFile, 'thumbnails', 'image');

        const video = await Video.create({
            title: req.body.title,
            description: req.body.description,
            tags: req.body.tags ? req.body.tags.split(',') : [],
            videoUrl: videoResult.secure_url,
            thumbnailUrl: thumbnailResult.secure_url,
            user: req.user.id,
            status: 'pending' // Default status
        });

        res.status(201).json({
            success: true,
            data: video
        });

    } catch (err) {
        next(err);
    }
};

// @desc    Like/Unlike video
// @route   PUT /api/videos/:id/like
// @access  Private
exports.likeVideo = async (req, res, next) => {
    try {
        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }

        // Check if video has already been liked
        if (video.likes.filter(like => like.toString() === req.user.id).length > 0) {
            // Get remove index
            const removeIndex = video.likes.map(like => like.toString()).indexOf(req.user.id);
            video.likes.splice(removeIndex, 1);
        } else {
            // Check if user has disliked, if so, remove dislike
            if (video.dislikes && video.dislikes.filter(dislike => dislike.toString() === req.user.id).length > 0) {
                const removeIndex = video.dislikes.map(dislike => dislike.toString()).indexOf(req.user.id);
                video.dislikes.splice(removeIndex, 1);
            }
            video.likes.unshift(req.user.id);
        }

        await video.save();

        res.status(200).json({
            success: true,
            data: {
                likes: video.likes,
                dislikes: video.dislikes || []
            }
        });

    } catch (err) {
        next(err);
    }
};

// @desc    Dislike/Undislike video
// @route   PUT /api/videos/:id/dislike
// @access  Private
exports.dislikeVideo = async (req, res, next) => {
    try {
        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }

        // Check if video has already been disliked
        if (video.dislikes && video.dislikes.filter(dislike => dislike.toString() === req.user.id).length > 0) {
            // Get remove index
            const removeIndex = video.dislikes.map(dislike => dislike.toString()).indexOf(req.user.id);
            video.dislikes.splice(removeIndex, 1);
        } else {
            // Check if user has liked, if so, remove like
            if (video.likes.filter(like => like.toString() === req.user.id).length > 0) {
                const removeIndex = video.likes.map(like => like.toString()).indexOf(req.user.id);
                video.likes.splice(removeIndex, 1);
            }
            
            if (!video.dislikes) video.dislikes = [];
            video.dislikes.unshift(req.user.id);
        }

        await video.save();

        res.status(200).json({
            success: true,
            data: {
                likes: video.likes,
                dislikes: video.dislikes
            }
        });

    } catch (err) {
        next(err);
    }
};

// @desc    Get related videos
// @route   GET /api/videos/:id/related
// @access  Public
exports.getRelatedVideos = async (req, res, next) => {
    try {
        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }

        const baseFilter = { status: 'approved', _id: { $ne: req.params.id } };
        const limit = 8;

        const sameCategory = await Video.find({ ...baseFilter, category: video.category })
          .sort('-createdAt').limit(limit).populate('user', 'username avatar');

        const byTags = await Video.find({ ...baseFilter, tags: { $in: video.tags } })
          .sort('-createdAt').limit(limit).populate('user', 'username avatar');

        const titleWords = video.title.split(/\s+/).filter(Boolean);
        const titleRegexes = titleWords.map(w => new RegExp(w, 'i'));
        const byTitle = await Video.find({ ...baseFilter, title: { $in: titleRegexes } })
          .sort('-createdAt').limit(limit).populate('user', 'username avatar');

        const descRegexes = titleWords.map(w => new RegExp(w, 'i'));
        const byDesc = await Video.find({ ...baseFilter, description: { $in: descRegexes } })
          .sort('-createdAt').limit(limit).populate('user', 'username avatar');

        const seen = new Set();
        const ordered = [];
        const pushUnique = (arr) => {
          for (const v of arr) {
            const id = v._id.toString();
            if (!seen.has(id)) {
              seen.add(id);
              ordered.push(v);
            }
          }
        };

        pushUnique(sameCategory);
        pushUnique(byTags);
        pushUnique(byTitle);
        pushUnique(byDesc);

        if (ordered.length < limit) {
          const more = await Video.find({ ...baseFilter, _id: { $nin: ordered.map(v => v._id) } })
            .sort('-createdAt').limit(limit - ordered.length).populate('user', 'username avatar');
          pushUnique(more);
        }

        res.status(200).json({
            success: true,
            count: ordered.length,
            data: ordered.slice(0, limit)
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Get subscribed videos
// @route   GET /api/videos/feed/subscribed
// @access  Private
exports.getSubscribedVideos = async (req, res, next) => {
    try {
        // This is a placeholder as Subscription model is not fully detailed in context
        // Assuming User has 'following' array
        const user = await User.findById(req.user.id);
        
        const videos = await Video.find({
            user: { $in: user.following },
            status: 'approved'
        }).sort('-createdAt').populate('user', 'username avatar');

        res.status(200).json({
            success: true,
            count: videos.length,
            data: videos
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Live search suggestions
// @route   GET /api/videos/suggestions
// @access  Public
exports.getSuggestions = async (req, res, next) => {
    try {
        const q = (req.query.q || '').trim();
        if (!q) {
            return res.status(200).json({ success: true, data: [] });
        }
        const regex = new RegExp(q, 'i');
        const baseFilter = { status: 'approved' };

        const titles = await Video.find({ ...baseFilter, title: { $regex: regex } })
          .select('title category tags').limit(8);
        const categories = await Video.find({ ...baseFilter, category: { $regex: regex } })
          .select('title category tags').limit(8);
        const tags = await Video.find({ ...baseFilter, tags: { $in: [regex] } })
          .select('title category tags').limit(8);

        const suggestions = [];
        const seen = new Set();
        const pushUnique = (str) => {
            if (!seen.has(str)) {
                seen.add(str);
                suggestions.push(str);
            }
        };

        titles.forEach(v => pushUnique(v.title));
        categories.forEach(v => pushUnique(v.category));
        tags.forEach(v => (v.tags || []).forEach(t => { if (regex.test(t)) pushUnique(t); }));

        res.status(200).json({ success: true, data: suggestions.slice(0, 8) });
    } catch (err) {
        next(err);
    }
};
