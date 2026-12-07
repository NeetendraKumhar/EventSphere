const r = require('express').Router(), Event = require('../models/Event'), Reg = require('../models/Registration');
const { protect, adminOnly } = require('../middleware/auth');

r.get('/', async (req, res) => {
  const { q, category } = req.query, f = { date: { $gte: new Date() } };
  if (category) f.category = category;
  if (q) { const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); f.$or = [{ title: rx }, { venue: rx }]; }
  res.json(await Event.find(f).sort('date'));
});
r.get('/all', protect, adminOnly, async (req, res) => res.json(await Event.find().sort('-date')));
r.get('/stats/summary', protect, adminOnly, async (req, res) => {
  const c = s => Reg.countDocuments({ status: s });
  const [events, confirmed, waitlisted, checkedIn] = await Promise.all([Event.countDocuments(), c('confirmed'), c('waitlisted'), c('checked-in')]);
  res.json({ events, confirmed, waitlisted, checkedIn });
});
r.get('/:id', async (req, res) => {
  const e = await Event.findById(req.params.id);
  e ? res.json(e) : res.status(404).json({ message: 'Event not found' });
});
r.post('/', protect, adminOnly, async (req, res) =>
  res.status(201).json(await Event.create({ ...req.body, createdBy: req.user._id })));
r.put('/:id', protect, adminOnly, async (req, res) =>
  res.json(await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })));
r.delete('/:id', protect, adminOnly, async (req, res) => {
  await Event.findByIdAndDelete(req.params.id);
  await Reg.deleteMany({ event: req.params.id });
  res.json({ message: 'Event deleted' });
});
r.get('/:id/attendees', protect, adminOnly, async (req, res) =>
  res.json(await Reg.find({ event: req.params.id, status: { $ne: 'cancelled' } }).populate('user', 'name email')));
module.exports = r;
