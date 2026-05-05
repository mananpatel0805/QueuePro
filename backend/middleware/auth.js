const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
    if (!token) {
      req.flash('error', 'Please log in to continue');
      return res.redirect('/login');
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'queuepro_jwt_secret');
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      req.flash('error', 'Session expired. Please log in again.');
      return res.redirect('/login');
    }
    req.user = user;
    res.locals.user = user;
    next();
  } catch (err) {
    req.flash('error', 'Session expired. Please log in again.');
    res.redirect('/login');
  }
};

const requireOwner = (req, res, next) => {
  if (req.user && req.user.role === 'owner') return next();
  req.flash('error', 'Access denied. Owner account required.');
  res.redirect('/login');
};

const requireCustomer = (req, res, next) => {
  if (req.user && req.user.role === 'customer') return next();
  req.flash('error', 'Access denied. Customer account required.');
  res.redirect('/login');
};

// API auth (returns JSON)
const apiProtect = async (req, res, next) => {
  try {
    const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
    if (!token) return res.status(401).json({ success: false, message: 'Unauthorized' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'queuepro_jwt_secret');
    req.user = await User.findById(decoded.id);
    if (!req.user) return res.status(401).json({ success: false, message: 'User not found' });
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

module.exports = { protect, requireOwner, requireCustomer, apiProtect };
