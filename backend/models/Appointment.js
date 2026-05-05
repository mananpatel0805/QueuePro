const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  business: { type: mongoose.Schema.Types.ObjectId, ref: 'BusinessProfile', required: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true }, // "10:00"
  endTime: { type: String, required: true },  // "10:30"
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in-service', 'completed', 'cancelled', 'no-show'],
    default: 'pending'
  },
  notes: { type: String, trim: true },
  cancelReason: { type: String, trim: true },
  reminderSent: { type: Boolean, default: false }
}, { timestamps: true });

// Prevent double booking
appointmentSchema.index({ business: 1, date: 1, timeSlot: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
