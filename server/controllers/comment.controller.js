const Comment = require('../models/Comment');
const Video = require('../models/Video');

// @desc    Get comments for a video
// @route   GET /api/videos/:videoId/comments
// @access  Public
exports.getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ video: req.params.videoId })
      .populate('user', 'username avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add comment
// @route   POST /api/videos/:videoId/comments
// @access  Private
exports.addComment = async (req, res, next) => {
  try {
    req.body.video = req.params.videoId;
    req.body.user = req.user.id;

    const video = await Video.findById(req.params.videoId);

    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    const comment = await Comment.create(req.body);
    
    // Populate user for immediate display
    await comment.populate('user', 'username avatar');

    res.status(201).json({
      success: true,
      data: comment
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    // Make sure user is comment owner or admin
    if (comment.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this comment' });
    }

    await comment.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};
