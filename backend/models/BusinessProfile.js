const mongoose = require('mongoose');

const workingHoursSchema = new mongoose.Schema({
  day: { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'] },
  isOpen: { type: Boolean, default: true },
  openTime: { type: String, default: '09:00' },
  closeTime: { type: String, default: '18:00' }
});

const businessProfileSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  businessName: { type: String, required: true, trim: true },
  category: { type: String, enum: ['Clinic', 'Salon', 'Coaching', 'Repair Shop', 'Spa', 'Gym', 'Other'], default: 'Other' },
  description: { type: String, trim: true },
  phone: { type: String, trim: true },
  email: { type: String, trim: true },
  address: { type: String, trim: true },
  logo: { type: String, default: '' },
  workingHours: [workingHoursSchema],
  queueActive: { type: Boolean, default: false },
  queuePaused: { type: Boolean, default: false },
  avgServiceTime: { type: Number, default: 15 }, // minutes
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Default working hours
businessProfileSchema.pre('save', function(next) {
  if (!this.workingHours || this.workingHours.length === 0) {
    const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    this.workingHours = days.map(day => ({
      day,
      isOpen: !['Saturday','Sunday'].includes(day),
      openTime: '09:00',
      closeTime: '18:00'
    }));
  }
  next();
});

module.exports = mongoose.model('BusinessProfile', businessProfileSchema);
