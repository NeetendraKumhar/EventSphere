const { Schema, model } = require('mongoose');
module.exports = model('Event', new Schema({
  title: { type: String, required: true, trim: true },
  description: String,
  category: { type: String, default: 'Other' },
  venue: { type: String, required: true },
  date: { type: Date, required: true },
  capacity: { type: Number, required: true, min: 1 },
  registeredCount: { type: Number, default: 0 },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true }));
