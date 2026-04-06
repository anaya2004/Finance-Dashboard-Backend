const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

const sendAuthResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);
  
  res.status(statusCode).json({
    success: true,
    data: {
      user: user.toJSON(),
      token
    }
  });
};

const register = asyncHandler(async (req, res, next) => {
  const { username, email, password, role } = req.body;
  
  const existingUser = await User.findOne({
    $or: [{ email }, { username }]
  });
  
  if (existingUser) {
    return next(new AppError('User with this email or username already exists', 400));
  }
  
  const user = await User.create({
    username,
    email,
    password,
    role: role || User.ROLES.VIEWER
  });
  
  sendAuthResponse(user, 201, res);
});

const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }
  
  const user = await User.findOne({ email }).select('+password');
  
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid credentials', 401));
  }
  
  if (!user.isActive) {
    return next(new AppError('Account is deactivated', 403));
  }
  
  sendAuthResponse(user, 200, res);
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user.toJSON()
  });
});

const updateDetails = asyncHandler(async (req, res, next) => {
  const { username, email } = req.body;
  
  const fieldsToUpdate = {};
  if (username) fieldsToUpdate.username = username;
  if (email) fieldsToUpdate.email = email;
  
  const user = await User.findByIdAndUpdate(
    req.user._id,
    fieldsToUpdate,
    { new: true, runValidators: true }
  );
  
  res.status(200).json({
    success: true,
    data: user.toJSON()
  });
});

const updatePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  
  const user = await User.findById(req.user._id).select('+password');
  
  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect', 401));
  }
  
  user.password = newPassword;
  await user.save();
  
  sendAuthResponse(user, 200, res);
});

module.exports = {
  register,
  login,
  getMe,
  updateDetails,
  updatePassword
};
