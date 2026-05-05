const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { protect, requireCustomer } = require('../middleware/auth');

router.use(protect, requireCustomer);

router.get('/dashboard', customerController.getDashboard);
router.get('/browse', customerController.getBusinesses);
router.get('/book/:businessId', customerController.getBooking);
router.post('/book', customerController.createAppointment);
router.get('/appointments', customerController.getAppointments);
router.post('/appointments/:id/cancel', customerController.cancelAppointment);
router.get('/queue/:businessId', customerController.getQueueJoin);
router.post('/queue/join', customerController.joinQueue);
router.get('/queue-status/:id', customerController.getQueueStatus);
router.post('/queue/:id/leave', customerController.leaveQueue);
router.get('/profile', customerController.getProfile);
router.post('/profile', customerController.updateProfile);

module.exports = router;
