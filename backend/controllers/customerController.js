const BusinessProfile = require('../models/BusinessProfile');
const Service = require('../models/Service');
const Appointment = require('../models/Appointment');
const QueueEntry = require('../models/QueueEntry');
const User = require('../models/User');

exports.getDashboard = async (req, res) => {
  try {
    const today = new Date(); today.setHours(0,0,0,0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1);

    const [upcomingAppointments, activeQueue] = await Promise.all([
      Appointment.find({ customer: req.user._id, date: { $gte: today }, status: { $in: ['pending','confirmed','in-service'] } })
        .populate({ path: 'business', select: 'businessName category' })
        .populate('service', 'name duration price')
        .sort({ date: 1, timeSlot: 1 })
        .limit(5),
      QueueEntry.find({ customer: req.user._id, status: { $in: ['waiting','in-service'] } })
        .populate({ path: 'business', select: 'businessName category' })
        .populate('service', 'name duration')
    ]);

    const recentHistory = await Appointment.find({ customer: req.user._id })
      .populate({ path: 'business', select: 'businessName' })
      .populate('service', 'name price')
      .sort({ createdAt: -1 })
      .limit(5);

    res.render('customer/dashboard', {
      title: 'My Dashboard - QueuePro',
      upcomingAppointments,
      activeQueue,
      recentHistory
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load dashboard');
    res.redirect('/');
  }
};

exports.getBusinesses = async (req, res) => {
  try {
    const { category, search } = req.query;
    let filter = { isActive: true };
    if (category && category !== 'all') filter.category = category;
    let businesses = await BusinessProfile.find(filter).populate('owner', 'name');
    if (search) {
      const s = search.toLowerCase();
      businesses = businesses.filter(b => b.businessName.toLowerCase().includes(s) || (b.description||'').toLowerCase().includes(s));
    }
    res.render('customer/businesses', { title: 'Browse Services - QueuePro', businesses, filters: { category, search } });
  } catch (err) {
    req.flash('error', 'Failed to load businesses');
    res.redirect('/customer/dashboard');
  }
};

exports.getBooking = async (req, res) => {
  try {
    const business = await BusinessProfile.findById(req.params.businessId);
    if (!business) { req.flash('error', 'Business not found'); return res.redirect('/customer/browse'); }
    const services = await Service.find({ business: business._id, isActive: true });
    const { date, serviceId } = req.query;
    let slots = [], bookedSlots = [];
    if (date && serviceId) {
      const service = await Service.findById(serviceId);
      const d = new Date(date); d.setHours(0,0,0,0);
      const next = new Date(d); next.setDate(next.getDate()+1);
      bookedSlots = await Appointment.find({ business: business._id, date: { $gte: d, $lt: next }, status: { $ne: 'cancelled' } }).select('timeSlot');
      const booked = bookedSlots.map(b => b.timeSlot);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
      const hours = business.workingHours.find(h => h.day === dayName);
      if (hours && hours.isOpen && service) {
        const [startH, startM] = hours.openTime.split(':').map(Number);
        const [endH, endM] = hours.closeTime.split(':').map(Number);
        let cur = startH * 60 + startM;
        const end = endH * 60 + endM;
        while (cur + service.duration <= end) {
          const h = Math.floor(cur/60).toString().padStart(2,'0');
          const m = (cur%60).toString().padStart(2,'0');
          slots.push({ time: `${h}:${m}`, available: !booked.includes(`${h}:${m}`) });
          cur += service.duration;
        }
      }
    }
    res.render('customer/booking', { title: 'Book Appointment - QueuePro', business, services, slots, selectedDate: date||'', selectedService: serviceId||'' });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load booking page');
    res.redirect('/customer/browse');
  }
};

exports.createAppointment = async (req, res) => {
  try {
    const { businessId, serviceId, date, timeSlot, notes } = req.body;
    if (!businessId || !serviceId || !date || !timeSlot) {
      req.flash('error', 'All fields are required');
      return res.redirect(`/customer/book/${businessId}`);
    }
    const service = await Service.findById(serviceId);
    if (!service) { req.flash('error', 'Service not found'); return res.redirect('/customer/browse'); }

    const d = new Date(date); d.setHours(0,0,0,0);
    const next = new Date(d); next.setDate(next.getDate()+1);

    const conflict = await Appointment.findOne({ business: businessId, date: { $gte: d, $lt: next }, timeSlot, status: { $ne: 'cancelled' } });
    if (conflict) { req.flash('error', 'This slot is already booked. Please choose another.'); return res.redirect(`/customer/book/${businessId}?date=${date}&serviceId=${serviceId}`); }

    // Calculate end time
    const [h, m] = timeSlot.split(':').map(Number);
    const endMin = h * 60 + m + service.duration;
    const endTime = `${Math.floor(endMin/60).toString().padStart(2,'0')}:${(endMin%60).toString().padStart(2,'0')}`;

    await Appointment.create({ customer: req.user._id, business: businessId, service: serviceId, date: d, timeSlot, endTime, notes, status: 'pending' });
    req.flash('success', 'Appointment booked successfully!');
    res.redirect('/customer/appointments');
  } catch (err) {
    if (err.code === 11000) { req.flash('error', 'Slot conflict. Please choose another slot.'); }
    else { req.flash('error', 'Failed to book appointment'); }
    res.redirect('/customer/browse');
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const { status } = req.query;
    let filter = { customer: req.user._id };
    if (status && status !== 'all') filter.status = status;
    const appointments = await Appointment.find(filter)
      .populate({ path: 'business', select: 'businessName category address phone' })
      .populate('service', 'name duration price')
      .sort({ date: -1 });
    res.render('customer/appointments', { title: 'My Appointments - QueuePro', appointments, filters: { status } });
  } catch (err) {
    req.flash('error', 'Failed to load appointments');
    res.redirect('/customer/dashboard');
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({ _id: req.params.id, customer: req.user._id });
    if (!appointment) { req.flash('error', 'Appointment not found'); return res.redirect('/customer/appointments'); }
    if (['completed','cancelled'].includes(appointment.status)) { req.flash('error', 'Cannot cancel this appointment'); return res.redirect('/customer/appointments'); }
    await Appointment.findByIdAndUpdate(req.params.id, { status: 'cancelled', cancelReason: req.body.reason || 'Cancelled by customer' });
    req.flash('success', 'Appointment cancelled');
    res.redirect('/customer/appointments');
  } catch (err) {
    req.flash('error', 'Failed to cancel appointment');
    res.redirect('/customer/appointments');
  }
};

// Queue
exports.getQueueJoin = async (req, res) => {
  try {
    const business = await BusinessProfile.findById(req.params.businessId);
    if (!business) { req.flash('error', 'Business not found'); return res.redirect('/customer/browse'); }
    const services = await Service.find({ business: business._id, isActive: true });
    const today = new Date(); today.setHours(0,0,0,0);
    const myEntry = await QueueEntry.findOne({ customer: req.user._id, business: business._id, status: { $in: ['waiting','in-service'] }, date: { $gte: today } });
    res.render('customer/queue-join', { title: 'Join Queue - QueuePro', business, services, myEntry });
  } catch (err) {
    req.flash('error', 'Failed to load queue page');
    res.redirect('/customer/browse');
  }
};

exports.joinQueue = async (req, res) => {
  try {
    const { businessId, serviceId, notes } = req.body;
    const business = await BusinessProfile.findById(businessId);
    if (!business.queueActive) { req.flash('error', 'Queue is not active for this business'); return res.redirect(`/customer/queue/${businessId}`); }
    if (business.queuePaused) { req.flash('error', 'Queue is currently paused. Please try again shortly.'); return res.redirect(`/customer/queue/${businessId}`); }

    const today = new Date(); today.setHours(0,0,0,0);
    const existing = await QueueEntry.findOne({ customer: req.user._id, business: businessId, status: { $in: ['waiting','in-service'] }, date: { $gte: today } });
    if (existing) { req.flash('error', 'You are already in the queue'); return res.redirect(`/customer/queue-status/${existing._id}`); }

    const lastEntry = await QueueEntry.findOne({ business: businessId, date: { $gte: today } }).sort({ tokenNumber: -1 });
    const tokenNumber = (lastEntry ? lastEntry.tokenNumber : 0) + 1;
    const waitingCount = await QueueEntry.countDocuments({ business: businessId, status: 'waiting', date: { $gte: today } });
    const estimatedWaitTime = waitingCount * (business.avgServiceTime || 15);

    const entry = await QueueEntry.create({ business: businessId, customer: req.user._id, service: serviceId, tokenNumber, position: waitingCount + 1, estimatedWaitTime, notes, date: today });
    req.flash('success', `You joined the queue! Your token: #${tokenNumber}`);
    res.redirect(`/customer/queue-status/${entry._id}`);
  } catch (err) {
    req.flash('error', 'Failed to join queue');
    res.redirect('/customer/browse');
  }
};

exports.getQueueStatus = async (req, res) => {
  try {
    const entry = await QueueEntry.findById(req.params.id)
      .populate({ path: 'business', select: 'businessName category avgServiceTime queuePaused' })
      .populate('service', 'name duration price');
    if (!entry) { req.flash('error', 'Queue entry not found'); return res.redirect('/customer/dashboard'); }

    const today = new Date(); today.setHours(0,0,0,0);
    const ahead = await QueueEntry.countDocuments({ business: entry.business._id, status: 'waiting', tokenNumber: { $lt: entry.tokenNumber }, date: { $gte: today } });
    const inService = await QueueEntry.findOne({ business: entry.business._id, status: 'in-service', date: { $gte: today } });

    res.render('customer/queue-status', { title: 'Queue Status - QueuePro', entry, ahead, inService });
  } catch (err) {
    req.flash('error', 'Failed to load queue status');
    res.redirect('/customer/dashboard');
  }
};

exports.leaveQueue = async (req, res) => {
  try {
    const entry = await QueueEntry.findOne({ _id: req.params.id, customer: req.user._id });
    if (!entry || entry.status !== 'waiting') { req.flash('error', 'Cannot leave queue at this stage'); return res.redirect('/customer/dashboard'); }
    await QueueEntry.findByIdAndUpdate(req.params.id, { status: 'cancelled' });
    req.flash('success', 'Left the queue');
    res.redirect('/customer/dashboard');
  } catch (err) {
    req.flash('error', 'Failed to leave queue');
    res.redirect('/customer/dashboard');
  }
};

exports.getProfile = async (req, res) => {
  res.render('customer/profile', { title: 'My Profile - QueuePro', profileUser: req.user });
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    await User.findByIdAndUpdate(req.user._id, { name, phone });
    req.flash('success', 'Profile updated');
    res.redirect('/customer/profile');
  } catch (err) {
    req.flash('error', 'Failed to update profile');
    res.redirect('/customer/profile');
  }
};
