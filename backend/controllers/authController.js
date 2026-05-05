const User = require('../models/User');
const BusinessProfile = require('../models/BusinessProfile');
const jwt = require('jsonwebtoken');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'queuepro_jwt_secret', { expiresIn: '7d' });

const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    secure: process.env.NODE_ENV === 'production'
  });
};

exports.getLogin = (req, res) => {
  if (req.cookies.token) {
    try {
      const decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET || 'queuepro_jwt_secret');
      if (decoded) return res.redirect('/dashboard');
    } catch(e) {}
  }
  res.render('auth/login', { title: 'Login - QueuePro' });
};

exports.getRegister = (req, res) => {
  res.render('auth/register', { title: 'Register - QueuePro' });
};

exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      req.flash('error', 'Please provide email and password');
      return res.redirect('/login');
    }
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/login');
    }
    const token = signToken(user._id);
    setTokenCookie(res, token);
    req.flash('success', `Welcome back, ${user.name}!`);
    if (user.role === 'owner') return res.redirect('/owner/dashboard');
    return res.redirect('/customer/dashboard');
  } catch (err) {
    req.flash('error', 'Login failed. Please try again.');
    res.redirect('/login');
  }
};

exports.postRegister = async (req, res) => {
  try {
    const { name, email, password, confirmPassword, role, phone } = req.body;
    if (!name || !email || !password || !role) {
      req.flash('error', 'All fields are required');
      return res.redirect('/register');
    }
    if (password !== confirmPassword) {
      req.flash('error', 'Passwords do not match');
      return res.redirect('/register');
    }
    if (password.length < 6) {
      req.flash('error', 'Password must be at least 6 characters');
      return res.redirect('/register');
    }
    const existing = await User.findOne({ email });
    if (existing) {
      req.flash('error', 'Email already registered');
      return res.redirect('/register');
    }
    const user = await User.create({ name, email, password, role, phone });
    if (role === 'owner') {
      await BusinessProfile.create({ owner: user._id, businessName: `${name}'s Business` });
    }
    const token = signToken(user._id);
    setTokenCookie(res, token);
    req.flash('success', 'Account created successfully! Welcome to QueuePro.');
    if (role === 'owner') return res.redirect('/owner/dashboard');
    return res.redirect('/customer/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Registration failed. Please try again.');
    res.redirect('/register');
  }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  req.flash('success', 'Logged out successfully');
  res.redirect('/login');
};

exports.getDashboard = async (req, res) => {
  if (req.user.role === 'owner') return res.redirect('/owner/dashboard');
  return res.redirect('/customer/dashboard');
};
