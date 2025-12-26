const express = require('express');
const {
  getPendingVideos,
  getAllVideos,
  deleteVideo,
  approveVideo,
  rejectVideo,
  getUsers,
  deleteUser,
  getAnalytics,
  getOtpSettings,
  updateOtpSettings
} = require('../controllers/admin.controller');
const {
    loginAdmin,
    getMe,
    logout
} = require('../controllers/adminAuth.controller');
const upload = require('../middlewares/upload');
const { createVideo } = require('../controllers/video.controller');

const router = express.Router();

const { verifyAdmin } = require('../middlewares/adminAuth');

// Public routes
router.post('/login', loginAdmin);
router.get('/logout', logout);

// Protected routes
router.use(verifyAdmin);

router.get('/me', getMe);
router.get('/analytics', getAnalytics);
router.get('/settings/otp', getOtpSettings);
router.put('/settings/otp', updateOtpSettings);

// Video Management
router.get('/videos', getAllVideos);
router.get('/videos/pending', getPendingVideos);
router.put('/videos/:id/approve', approveVideo);
router.put('/videos/:id/reject', rejectVideo);
router.delete('/videos/:id', deleteVideo);

// Video Upload (Reuse Video Controller logic but auth as admin)
router.post('/videos/upload', upload.fields([{ name: 'video', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }]), createVideo);

// User Management
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);

module.exports = router;
