const QueueEntry = require('../models/QueueEntry');
const BusinessProfile = require('../models/BusinessProfile');

exports.getQueueStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const entry = await QueueEntry.findById(id).populate('business', 'avgServiceTime queuePaused queueActive').populate('service', 'name');
    if (!entry) return res.json({ success: false, message: 'Not found' });

    const today = new Date(); today.setHours(0,0,0,0);
    const ahead = await QueueEntry.countDocuments({ business: entry.business._id, status: 'waiting', tokenNumber: { $lt: entry.tokenNumber }, date: { $gte: today } });
    const estimatedWait = ahead * (entry.business.avgServiceTime || 15);

    res.json({ success: true, status: entry.status, tokenNumber: entry.tokenNumber, position: ahead + 1, estimatedWait, queuePaused: entry.business.queuePaused });
  } catch (err) {
    res.json({ success: false, message: 'Error' });
  }
};

exports.getBusinessQueue = async (req, res) => {
  try {
    const business = await BusinessProfile.findOne({ owner: req.user._id });
    if (!business) return res.json({ success: false });
    const today = new Date(); today.setHours(0,0,0,0);
    const queue = await QueueEntry.find({ business: business._id, date: { $gte: today }, status: { $in: ['waiting','in-service'] } })
      .populate('customer', 'name').populate('service', 'name duration').sort({ tokenNumber: 1 });
    res.json({ success: true, queue, queueActive: business.queueActive, queuePaused: business.queuePaused });
  } catch (err) {
    res.json({ success: false });
  }
};
