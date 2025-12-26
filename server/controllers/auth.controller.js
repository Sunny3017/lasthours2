const User = require('../models/User');
const generateOTP = require('../utils/otp');
const sendEmail = require('../utils/email');
const bcrypt = require('bcryptjs');
const Settings = require('../models/Settings');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
        // If user exists but not verified, we can resend OTP or update details
        if (!user.isVerified) {
             // Logic to handle unverified user re-registration could go here
             // For now, let's just say email taken
             return res.status(400).json({ success: false, message: 'Email already registered' });
        }
        return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    
    // Check username
    const userByUsername = await User.findOne({ username });
    if (userByUsername) {
        return res.status(400).json({ success: false, message: 'Username already taken' });
    }

    // Create user
    user = await User.create({
      username,
      email,
      password,
      isVerified: false
    });

    const settings = await Settings.findOne();
    if (settings && settings.otpRegistrationEnabled) {
        // Generate OTP
        const otp = generateOTP();
        const minutes = parseInt(process.env.OTP_EXPIRY_MINUTES || '5', 10);
        const otpExpire = Date.now() + minutes * 60 * 1000;

        // Hash OTP
        const salt = await bcrypt.genSalt(10);
        user.otp = await bcrypt.hash(otp, salt);
        user.otpExpire = otpExpire;
        await user.save({ validateBeforeSave: false });

        // Send email
        const message = `Your verification code is: ${otp}. It expires in ${minutes} minutes.`;
        try {
          await sendEmail({
            email: user.email,
            subject: 'LastHours Account Verification',
            message
          });

          res.status(200).json({
            success: true,
            message: 'Email sent with verification code',
            userId: user._id
          });
        } catch (err) {
          user.otp = undefined;
          user.otpExpire = undefined;
          await user.save({ validateBeforeSave: false });
          return res.status(500).json({ success: false, message: 'Email could not be sent' });
        }
    } else {
        user.isVerified = true;
        await user.save();
        return sendTokenResponse(user, 200, res);
    }

  } catch (err) {
    next(err);
  }
};

// @desc    Verify Registration OTP
// @route   POST /api/auth/verify-register
// @access  Public
exports.verifyRegister = async (req, res, next) => {
    try {
        const { userId, otp } = req.body;

        const user = await User.findById(userId).select('+otp');

        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid user' });
        }

        if (user.isVerified) {
             return res.status(400).json({ success: false, message: 'User already verified' });
        }

        if (user.otpExpire < Date.now()) {
            return res.status(400).json({ success: false, message: 'OTP expired' });
        }

        const isMatch = await bcrypt.compare(otp, user.otp);

        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
        }

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpire = undefined;
        await user.save();

        sendTokenResponse(user, 200, res);

    } catch (err) {
        next(err);
    }
};

// @desc    Login user (Step 1)
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide an email and password' });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    
    if (!user.isVerified) {
         return res.status(401).json({ success: false, message: 'Please verify your email first' });
    }

    const settings = await Settings.findOne();
    const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.ip;
    const ua = req.headers['user-agent'] || '';
    const suspicious = (user.lastLoginIp && user.lastLoginIp !== ip) || (user.lastLoginUA && user.lastLoginUA !== ua);
    if (settings && settings.otpSuspiciousEnabled && suspicious) {
        const otp = generateOTP();
        const minutes = parseInt(process.env.OTP_EXPIRY_MINUTES || '5', 10);
        const otpExpire = Date.now() + minutes * 60 * 1000;
        const salt = await bcrypt.genSalt(10);
        if (user.otpLastRequestAt && user.otpLastRequestAt > Date.now() - 60 * 1000) {
            return res.status(429).json({ success: false, message: 'Please wait before requesting another code' });
        }
        user.otp = await bcrypt.hash(otp, salt);
        user.otpExpire = otpExpire;
        user.otpLastRequestAt = Date.now();
        await user.save({ validateBeforeSave: false });
        const message = `Your login verification code is: ${otp}. It expires in ${minutes} minutes.`;
        try {
            await sendEmail({
                email: user.email,
                subject: 'LastHours Login Verification',
                message
            });
            return res.status(200).json({
                success: true,
                message: 'OTP sent to email',
                userId: user._id
            });
        } catch (err) {
            return res.status(500).json({ success: false, message: 'Email could not be sent' });
        }
    } else {
        await User.findByIdAndUpdate(user._id, { lastLoginIp: ip, lastLoginUA: ua });
        return sendTokenResponse(user, 200, res);
    }

  } catch (err) {
    next(err);
  }
};

// @desc    Verify Login OTP (Step 2)
// @route   POST /api/auth/verify-login
// @access  Public
exports.verifyLogin = async (req, res, next) => {
    try {
        const settings = await Settings.findOne();
        if (!settings || !settings.otpSuspiciousEnabled) {
            return res.status(400).json({ success: false, message: 'OTP verification not required' });
        }

        const { userId, otp } = req.body;
        const user = await User.findById(userId).select('+otp');

        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid user' });
        }

        if (!user.otp || !user.otpExpire) {
            return res.status(400).json({ success: false, message: 'No OTP challenge pending' });
        }

        if (user.otpExpire < Date.now()) {
            user.otp = undefined;
            user.otpExpire = undefined;
            await user.save({ validateBeforeSave: false });
            return res.status(400).json({ success: false, message: 'OTP expired' });
        }

        const isMatch = await bcrypt.compare(otp, user.otp);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
        }

        user.otp = undefined;
        user.otpExpire = undefined;
        await user.save({ validateBeforeSave: false });

        sendTokenResponse(user, 200, res);

    } catch (err) {
        next(err);
    }
};

// @desc    Forgot Password
// @route   POST /api/auth/forgotpassword
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'There is no user with that email' });
    }

    const settings = await Settings.findOne();
    if (!settings || !settings.otpForgotEnabled) {
        return res.status(400).json({ success: false, message: 'Forgot password OTP flow disabled by admin' });
    }

    // Generate OTP
    const otp = generateOTP();
    const minutes = parseInt(process.env.OTP_EXPIRY_MINUTES || '5', 10);
    const otpExpire = Date.now() + minutes * 60 * 1000;

    // Hash OTP
    const salt = await bcrypt.genSalt(10);
    if (user.otpLastRequestAt && user.otpLastRequestAt > Date.now() - 60 * 1000) {
        return res.status(429).json({ success: false, message: 'Please wait before requesting another code' });
    }
    user.otp = await bcrypt.hash(otp, salt);
    user.otpExpire = otpExpire;
    user.otpLastRequestAt = Date.now();
    await user.save({ validateBeforeSave: false });

    // Send email
    const message = `You are receiving this email because you (or someone else) requested a password reset. Your verification code is: ${otp}. It expires in ${minutes} minutes.`;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset Code',
        message
      });

      res.status(200).json({ success: true, message: 'Email sent', userId: user._id });
    } catch (err) {
      user.otp = undefined;
      user.otpExpire = undefined;
      await user.save({ validateBeforeSave: false });
      return res.status(500).json({ success: false, message: 'Email could not be sent' });
    }
  } catch (err) {
    next(err);
  }
};

// @desc    Reset Password
// @route   PUT /api/auth/resetpassword
// @access  Public
exports.resetPassword = async (req, res, next) => {
    try {
        const { userId, otp, password } = req.body;

        const user = await User.findById(userId).select('+otp');

        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid user' });
        }

        if (user.otpExpire < Date.now()) {
            return res.status(400).json({ success: false, message: 'OTP expired' });
        }

        const isMatch = await bcrypt.compare(otp, user.otp);

        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
        }

        // Set new password
        user.password = password;
        user.otp = undefined;
        user.otpExpire = undefined;
        await user.save();

        sendTokenResponse(user, 200, res);

    } catch (err) {
        next(err);
    }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Log user out / clear cookie
// @route   GET /api/auth/logout
// @access  Private
exports.logout = async (req, res, next) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.status(200).json({
    success: true,
    data: {}
  });
};

// Get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();

  const options = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true
  };

  if (process.env.NODE_ENV === 'production') {
    options.secure = true;
  }

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      user
    });
};
