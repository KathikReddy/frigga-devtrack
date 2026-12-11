const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

function createToken(userId) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be configured and at least 32 characters long.');
  }

  return jwt.sign(
    { sub: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' },
  );
}

function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

async function register(req, res) {
  const { name, email, password } = req.body;
  const user = await User.create({ name, email, password });
  const token = createToken(user._id);
  res.status(201).json({ data: { user: serializeUser(user), token } });
}

async function login(req, res, next) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new ApiError(401, 'Email or password is incorrect.'));
  }

  return res.json({ data: { user: serializeUser(user), token: createToken(user._id) } });
}

function currentUser(req, res) {
  return res.json({ data: { user: serializeUser(req.user) } });
}

module.exports = { currentUser, login, register };
