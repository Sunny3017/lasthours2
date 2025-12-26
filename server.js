const express = require('express');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const connectDB = require('./server/config/database');

// Load env vars
dotenv.config();

const app = express();
app.set('trust proxy', 1);

// Body parser
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Cookie parser
app.use(cookieParser());

// Security headers
app.use(helmet());

// Sanitize data
app.use(mongoSanitize());

// Rate limiting
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 mins
  max: 100
});
app.use('/api', limiter);

// CORS
app.use(cors({
  origin: ['https://gaurcity1.online'],
  credentials: true
}));

// Routes
app.use('/api/auth', require('./server/routes/auth.routes'));
app.use('/api/users', require('./server/routes/user.routes'));
app.use('/api/videos', require('./server/routes/video.routes'));
app.use('/api/comments', require('./server/routes/comment.routes'));
app.use('/api/admin', require('./server/routes/admin.routes'));

// Error handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = parseInt(process.env.PORT, 10) || 5003;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });
};

startServer();
