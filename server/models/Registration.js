const { Schema, model } = require('mongoose');
const s = new Schema({
  event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['confirmed', 'waitlisted', 'cancelled', 'checked-in'], default: 'confirmed' },
  ticketCode: { type: String, unique: true, sparse: true }
}, { timestamps: true });
s.index({ event: 1, user: 1 }, { unique: true });
module.exports = model('Registration', s);
