const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    console.error('*** PLEASE CHECK YOUR MONGODB ATLAS NETWORK ACCESS (IP WHITELIST) ***');
    process.exit(1);
  }
};

module.exports = connectDB;
