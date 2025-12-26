const express = require('express');
const {
  getVideos,
  getVideo,
  createVideo,
  updateVideo,
  deleteVideo,
  likeVideo,
  dislikeVideo,
  getRelatedVideos,
  getSubscribedVideos,
  getSuggestions
} = require('../controllers/video.controller');

const { protect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

// Include other resource routers
const commentRouter = require('./comment.routes');

const router = express.Router();

// Re-route into other resource routers
router.use('/:videoId/comments', commentRouter);

router.get('/feed/subscribed', protect, getSubscribedVideos);

router.route('/')
  .get(getVideos)
  .post(protect, upload.fields([{ name: 'video', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }]), createVideo);

router.route('/:id')
  .get(getVideo);

router.route('/:id/like')
  .put(protect, likeVideo);

router.route('/:id/dislike')
  .put(protect, dislikeVideo);

router.route('/:id/related')
  .get(getRelatedVideos);

router.get('/suggestions', getSuggestions);

module.exports = router;
