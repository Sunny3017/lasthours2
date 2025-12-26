const mongoose = require('mongoose');

const SettingsSchema = new mongoose.Schema({
  otpRegistrationEnabled: { type: Boolean, default: true },
  otpForgotEnabled: { type: Boolean, default: true },
  otpSuspiciousEnabled: { type: Boolean, default: true },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Settings', SettingsSchema);
