const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./server/models/User');
const connectDB = require('./server/config/database');

// Load env vars
dotenv.config();

const seedAdmin = async () => {
  try {
    await connectDB();

    const email = 'sunnychaudhary3792@gmail.com';
    const password = 'siya3017';
    const username = 'AdminSunny';

    // Check if user exists
    let user = await User.findOne({ email });

    if (user) {
      user.role = 'admin';
      user.password = password; // Will be hashed by pre-save hook
      await user.save();
      console.log('Admin user updated successfully');
    } else {
      user = await User.create({
        username,
        email,
        password,
        role: 'admin',
        isVerified: true
      });
      console.log('Admin user created successfully');
    }

    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedAdmin();
