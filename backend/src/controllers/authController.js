const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const cookieOptions = () => ({
  httpOnly: true,
  // 'none' + secure is required for cross-site cookies (frontend and backend
  // live on different domains in production, e.g. vercel.app + onrender.com).
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  creditScore: user.creditScore,
});

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({ name, email, password, phone });
  const token = generateToken(user._id, user.role);
  res.cookie('token', token, cookieOptions());
  res.status(201).json({ success: true, user: publicUser(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated');

  const token = generateToken(user._id, user.role);
  res.cookie('token', token, cookieOptions());
  res.json({ success: true, user: publicUser(user) });
});

exports.logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', cookieOptions());
  res.json({ success: true, message: 'Logged out' });
});

exports.getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});
