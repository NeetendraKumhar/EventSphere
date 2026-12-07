const r = require('express').Router(), crypto = require('crypto');
const Event = require('../models/Event'), Reg = require('../models/Registration');
const { protect, adminOnly } = require('../middleware/auth');
const code = () => crypto.randomBytes(4).toString('hex').toUpperCase();
r.use(protect);

// Staff check-in by ticket code
r.post('/checkin', adminOnly, async (req, res) => {
  const g = await Reg.findOne({ ticketCode: (req.body.ticketCode || '').trim().toUpperCase() }).populate('user', 'name');
  if (!g) return res.status(404).json({ message: 'Ticket not found' });
  if (g.status !== 'confirmed') return res.status(400).json({ message: `Ticket is ${g.status}` });
  g.status = 'checked-in'; await g.save();
  res.json({ message: `${g.user.name} checked in` });
});

r.get('/mine', async (req, res) =>
  res.json(await Reg.find({ user: req.user._id, status: { $ne: 'cancelled' } }).populate('event').sort('-createdAt')));

// Register: confirmed if seats remain (atomic), otherwise waitlisted
r.post('/:eventId', async (req, res) => {
  const ev = await Event.findById(req.params.eventId);
  if (!ev) return res.status(404).json({ message: 'Event not found' });
  if (ev.date < new Date()) return res.status(400).json({ message: 'This event has already happened' });
  let reg = await Reg.findOne({ event: ev._id, user: req.user._id });
  if (reg && reg.status !== 'cancelled') return res.status(400).json({ message: 'You are already registered' });
  const got = await Event.findOneAndUpdate(
    { _id: ev._id, $expr: { $lt: ['$registeredCount', '$capacity'] } }, { $inc: { registeredCount: 1 } });
  const status = got ? 'confirmed' : 'waitlisted';
  if (reg) { reg.status = status; reg.ticketCode = code(); await reg.save(); }
  else reg = await Reg.create({ event: ev._id, user: req.user._id, status, ticketCode: code() });
  res.status(201).json(reg);
});

// Cancel: frees the seat and auto-promotes the oldest waitlisted person
r.delete('/:id', async (req, res) => {
  const reg = await Reg.findOne({ _id: req.params.id, user: req.user._id });
  if (!reg || ['cancelled', 'checked-in'].includes(reg.status))
    return res.status(400).json({ message: 'This ticket cannot be cancelled' });
  const was = reg.status; reg.status = 'cancelled'; await reg.save();
  if (was === 'confirmed') {
    const next = await Reg.findOneAndUpdate({ event: reg.event, status: 'waitlisted' }, { status: 'confirmed' }, { sort: { createdAt: 1 } });
    if (!next) await Event.findByIdAndUpdate(reg.event, { $inc: { registeredCount: -1 } });
  }
  res.json({ message: 'Registration cancelled' });
});
module.exports = r;
