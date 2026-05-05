const BusinessProfile = require('../models/BusinessProfile');
const Service = require('../models/Service');
const Appointment = require('../models/Appointment');
const QueueEntry = require('../models/QueueEntry');
const User = require('../models/User');

// Dashboard
exports.getDashboard = async (req, res) => {
  try {
    const business = await BusinessProfile.findOne({ owner: req.user._id });
    if (!business) {
      req.flash('error', 'Business profile not found');
      return res.redirect('/owner/profile');
    }

    const today = new Date(); today.setHours(0,0,0,0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

    const [todayAppointments, liveQueue, totalServices, stats] = await Promise.all([
      Appointment.find({ business: business._id, date: { $gte: today, $lt: tomorrow } })
        .populate('customer', 'name phone email')
        .populate('service', 'name duration price')
        .sort({ timeSlot: 1 }),
      QueueEntry.find({ business: business._id, date: { $gte: today }, status: { $in: ['waiting', 'in-service'] } })
        .populate('customer', 'name phone')
        .populate('service', 'name duration')
        .sort({ tokenNumber: 1 }),
      Service.countDocuments({ owner: req.user._id, isActive: true }),
      Appointment.aggregate([
        { $match: { business: business._id, date: { $gte: today, $lt: tomorrow } } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ])
    ]);

    const statusCounts = { pending: 0, confirmed: 0, 'in-service': 0, completed: 0, cancelled: 0 };
    stats.forEach(s => { if (statusCounts[s._id] !== undefined) statusCounts[s._id] = s.count; });

    res.render('owner/dashboard', {
      title: 'Owner Dashboard - QueuePro',
      business,
      todayAppointments,
      liveQueue,
      totalServices,
      statusCounts,
      waitingCount: liveQueue.filter(q => q.status === 'waiting').length,
      inServiceCount: liveQueue.filter(q => q.status === 'in-service').length
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load dashboard');
    res.redirect('/');
  }
};

// Services
exports.getServices = async (req, res) => {
  try {
    const services = await Service.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.render('owner/services', { title: 'Services - QueuePro', services });
  } catch (err) {
    req.flash('error', 'Failed to load services');
    res.redirect('/owner/dashboard');
  }
};

exports.createService = async (req, res) => {
  try {
    const business = await BusinessProfile.findOne({ owner: req.user._id });
    const { name, description, duration, price, category } = req.body;
    if (!name || !duration || price === undefined) {
      req.flash('error', 'Name, duration and price are required');
      return res.redirect('/owner/services');
    }
    await Service.create({ business: business._id, owner: req.user._id, name, description, duration: parseInt(duration), price: parseFloat(price), category });
    req.flash('success', 'Service created successfully');
    res.redirect('/owner/services');
  } catch (err) {
    req.flash('error', 'Failed to create service');
    res.redirect('/owner/services');
  }
};

exports.updateService = async (req, res) => {
  try {
    const { name, description, duration, price, category, isActive } = req.body;
    await Service.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { name, description, duration: parseInt(duration), price: parseFloat(price), category, isActive: isActive === 'true' }
    );
    req.flash('success', 'Service updated');
    res.redirect('/owner/services');
  } catch (err) {
    req.flash('error', 'Failed to update service');
    res.redirect('/owner/services');
  }
};

exports.deleteService = async (req, res) => {
  try {
    await Service.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, { isActive: false });
    req.flash('success', 'Service deactivated');
    res.redirect('/owner/services');
  } catch (err) {
    req.flash('error', 'Failed to delete service');
    res.redirect('/owner/services');
  }
};

// Appointments
exports.getAppointments = async (req, res) => {
  try {
    const business = await BusinessProfile.findOne({ owner: req.user._id });
    const { date, status, search } = req.query;

    let filter = { business: business._id };
    if (status && status !== 'all') filter.status = status;
    if (date) {
      const d = new Date(date); d.setHours(0,0,0,0);
      const next = new Date(d); next.setDate(next.getDate()+1);
      filter.date = { $gte: d, $lt: next };
    } else {
      const today = new Date(); today.setHours(0,0,0,0);
      const weekAhead = new Date(today); weekAhead.setDate(weekAhead.getDate()+7);
      filter.date = { $gte: new Date(today.getTime() - 7*24*60*60*1000), $lte: weekAhead };
    }

    let appointments = await Appointment.find(filter)
      .populate('customer', 'name phone email')
      .populate('service', 'name duration price')
      .sort({ date: 1, timeSlot: 1 });

    if (search) {
      const s = search.toLowerCase();
      appointments = appointments.filter(a =>
        a.customer.name.toLowerCase().includes(s) ||
        a.service.name.toLowerCase().includes(s)
      );
    }

    res.render('owner/appointments', {
      title: 'Appointments - QueuePro',
      appointments, business, filters: { date, status, search }
    });
  } catch (err) {
    req.flash('error', 'Failed to load appointments');
    res.redirect('/owner/dashboard');
  }
};

exports.updateAppointmentStatus = async (req, res) => {
  try {
    await Appointment.findByIdAndUpdate(req.params.id, { status: req.body.status });
    req.flash('success', 'Appointment status updated');
    res.redirect('/owner/appointments');
  } catch (err) {
    req.flash('error', 'Failed to update appointment');
    res.redirect('/owner/appointments');
  }
};

// Queue
exports.getQueue = async (req, res) => {
  try {
    const business = await BusinessProfile.findOne({ owner: req.user._id });
    const today = new Date(); today.setHours(0,0,0,0);
    const queue = await QueueEntry.find({ business: business._id, date: { $gte: today } })
      .populate('customer', 'name phone email')
      .populate('service', 'name duration price')
      .sort({ tokenNumber: 1 });

    res.render('owner/queue', { title: 'Live Queue - QueuePro', queue, business });
  } catch (err) {
    req.flash('error', 'Failed to load queue');
    res.redirect('/owner/dashboard');
  }
};

exports.updateQueueStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const entry = await QueueEntry.findById(req.params.id);
    if (!entry) { req.flash('error', 'Entry not found'); return res.redirect('/owner/queue'); }

    const update = { status };
    if (status === 'in-service') update.calledAt = new Date();
    if (status === 'completed' || status === 'cancelled') update.completedAt = new Date();

    await QueueEntry.findByIdAndUpdate(req.params.id, update);

    // Recalculate positions for waiting entries
    if (status !== 'waiting') {
      const waiting = await QueueEntry.find({
        business: entry.business,
        status: 'waiting',
        date: { $gte: new Date().setHours(0,0,0,0) }
      }).sort({ tokenNumber: 1 });

      for (let i = 0; i < waiting.length; i++) {
        await QueueEntry.findByIdAndUpdate(waiting[i]._id, { position: i + 1 });
      }
    }

    req.flash('success', 'Queue status updated');
    res.redirect('/owner/queue');
  } catch (err) {
    req.flash('error', 'Failed to update queue');
    res.redirect('/owner/queue');
  }
};

exports.toggleQueue = async (req, res) => {
  try {
    const business = await BusinessProfile.findOne({ owner: req.user._id });
    const { action } = req.body;
    let update = {};
    if (action === 'open') update = { queueActive: true, queuePaused: false };
    else if (action === 'close') update = { queueActive: false };
    else if (action === 'pause') update = { queuePaused: true };
    else if (action === 'resume') update = { queuePaused: false };
    await BusinessProfile.findByIdAndUpdate(business._id, update);
    req.flash('success', `Queue ${action}d successfully`);
    res.redirect('/owner/queue');
  } catch (err) {
    req.flash('error', 'Failed to update queue status');
    res.redirect('/owner/queue');
  }
};

// Profile
exports.getProfile = async (req, res) => {
  try {
    const business = await BusinessProfile.findOne({ owner: req.user._id });
    res.render('owner/profile', { title: 'Business Profile - QueuePro', business, ownerUser: req.user });
  } catch (err) {
    req.flash('error', 'Failed to load profile');
    res.redirect('/owner/dashboard');
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { businessName, category, description, phone, email, address, avgServiceTime } = req.body;
    await BusinessProfile.findOneAndUpdate(
      { owner: req.user._id },
      { businessName, category, description, phone, email, address, avgServiceTime: parseInt(avgServiceTime) || 15 }
    );
    if (req.body.ownerName) {
      await User.findByIdAndUpdate(req.user._id, { name: req.body.ownerName, phone: req.body.ownerPhone });
    }
    req.flash('success', 'Profile updated successfully');
    res.redirect('/owner/profile');
  } catch (err) {
    req.flash('error', 'Failed to update profile');
    res.redirect('/owner/profile');
  }
};

exports.updateWorkingHours = async (req, res) => {
  try {
    const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    const workingHours = days.map(day => ({
      day,
      isOpen: req.body[`${day}_open`] === 'on',
      openTime: req.body[`${day}_openTime`] || '09:00',
      closeTime: req.body[`${day}_closeTime`] || '18:00'
    }));
    await BusinessProfile.findOneAndUpdate({ owner: req.user._id }, { workingHours });
    req.flash('success', 'Working hours updated');
    res.redirect('/owner/profile');
  } catch (err) {
    req.flash('error', 'Failed to update working hours');
    res.redirect('/owner/profile');
  }
};

// Slots
exports.getSlots = async (req, res) => {
  try {
    const business = await BusinessProfile.findOne({ owner: req.user._id });
    const services = await Service.find({ owner: req.user._id, isActive: true });
    const { date } = req.query;
    let slots = [], appointments = [];
    if (date) {
      const d = new Date(date); d.setHours(0,0,0,0);
      const next = new Date(d); next.setDate(next.getDate()+1);
      appointments = await Appointment.find({ business: business._id, date: { $gte: d, $lt: next }, status: { $ne: 'cancelled' } })
        .populate('customer', 'name')
        .populate('service', 'name duration');

      // Generate time slots
      const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
      const hours = business.workingHours.find(h => h.day === dayName);
      if (hours && hours.isOpen) {
        const [startH, startM] = hours.openTime.split(':').map(Number);
        const [endH, endM] = hours.closeTime.split(':').map(Number);
        let cur = startH * 60 + startM;
        const end = endH * 60 + endM;
        while (cur + 30 <= end) {
          const h = Math.floor(cur/60).toString().padStart(2,'0');
          const m = (cur%60).toString().padStart(2,'0');
          const booked = appointments.find(a => a.timeSlot === `${h}:${m}`);
          slots.push({ time: `${h}:${m}`, booked: !!booked, appointment: booked || null });
          cur += 30;
        }
      }
    }
    res.render('owner/slots', { title: 'Slot Management - QueuePro', business, services, slots, appointments, selectedDate: date || '' });
  } catch (err) {
    req.flash('error', 'Failed to load slots');
    res.redirect('/owner/dashboard');
  }
};
