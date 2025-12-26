const express = require('express');
const {
  getUser,
  updateUser,
  followUser,
  getHistory,
  addToHistory,
  getLikedVideos
} = require('../controllers/user.controller');

const router = express.Router();

const { protect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

// Specific routes first to avoid collision with :username
router.get('/history/all', protect, getHistory);
router.put('/history/:videoId', protect, addToHistory);
router.get('/liked/all', protect, getLikedVideos);

router.get('/:username', getUser);
router.put('/profile', protect, upload.single('avatar'), updateUser);
router.put('/:id/follow', protect, followUser);

module.exports = router;
