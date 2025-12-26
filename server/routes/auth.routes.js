const express = require('express');
const {
  register,
  verifyRegister,
  login,
  verifyLogin,
  forgotPassword,
  resetPassword,
  getMe,
  logout
} = require('../controllers/auth.controller');

const router = express.Router();

const { protect } = require('../middlewares/auth');

router.post('/register', register);
router.post('/verify-register', verifyRegister);
router.post('/login', login);
router.post('/verify-login', verifyLogin);
router.post('/forgotpassword', forgotPassword);
router.put('/resetpassword', resetPassword);
router.get('/me', protect, getMe);
router.get('/logout', logout);

module.exports = router;
