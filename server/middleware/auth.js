const jwt = require('jsonwebtoken'), User = require('../models/User');
exports.protect = async (req, res, next) => {
  const t = (req.headers.authorization || '').split(' ')[1];
  if (!t) return res.status(401).json({ message: 'Not authorized' });
  try {
    req.user = await User.findById(jwt.verify(t, process.env.JWT_SECRET).id).select('-password');
    if (!req.user) throw 0;
    next();
  } catch { res.status(401).json({ message: 'Session expired, please log in again' }); }
};
exports.adminOnly = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Admin access only' });
