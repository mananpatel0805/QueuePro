const mongoose = require('mongoose');

const queueEntrySchema = new mongoose.Schema({
  business: { type: mongoose.Schema.Types.ObjectId, ref: 'BusinessProfile', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  tokenNumber: { type: Number, required: true },
  position: { type: Number },
  status: {
    type: String,
    enum: ['waiting', 'in-service', 'completed', 'cancelled', 'no-show'],
    default: 'waiting'
  },
  estimatedWaitTime: { type: Number, default: 0 }, // minutes
  joinedAt: { type: Date, default: Date.now },
  calledAt: { type: Date },
  completedAt: { type: Date },
  notes: { type: String, trim: true },
  date: { type: Date, default: () => new Date().setHours(0,0,0,0) }
}, { timestamps: true });

module.exports = mongoose.model('QueueEntry', queueEntrySchema);
