const r = require('express').Router(), jwt = require('jsonwebtoken'), bcrypt = require('bcryptjs');
const User = require('../models/User'), { protect } = require('../middleware/auth');
const sign = u => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const out = u => ({ id: u._id, name: u.name, email: u.email, role: u.role });

r.post('/register', async (req, res) => {
  const { name, email, password, isAdmin, role: requestedRole } = req.body;
  if (!name || !name.trim() || !email || !password || password.length < 6)
    return res.status(400).json({ message: 'Name, email and a password of 6+ characters are required' });
  const normalizedEmail = email.trim().toLowerCase();
  if (await User.findOne({ email: normalizedEmail }))
    return res.status(400).json({ message: 'This email is already registered' });
  let role = 'user';
  if (typeof isAdmin === 'boolean') {
    role = isAdmin ? 'admin' : 'user';
  } else if (requestedRole === 'admin' || requestedRole === 'user') {
    role = requestedRole;
  } 
  const u = await User.create({ name: name.trim(), email: normalizedEmail, role, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: sign(u), user: out(u) });
});
r.post('/login', async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || '', u.password)))
    return res.status(401).json({ message: 'Wrong email or password' });
  res.json({ token: sign(u), user: out(u) });
});
r.get('/me', protect, (req, res) => res.json(out(req.user)));
module.exports = r;
