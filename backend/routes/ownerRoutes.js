const express = require('express');
const router = express.Router();
const ownerController = require('../controllers/ownerController');
const { protect, requireOwner } = require('../middleware/auth');

router.use(protect, requireOwner);

router.get('/dashboard', ownerController.getDashboard);
router.get('/services', ownerController.getServices);
router.post('/services', ownerController.createService);
router.post('/services/:id/update', ownerController.updateService);
router.post('/services/:id/delete', ownerController.deleteService);
router.get('/appointments', ownerController.getAppointments);
router.post('/appointments/:id/status', ownerController.updateAppointmentStatus);
router.get('/queue', ownerController.getQueue);
router.post('/queue/:id/status', ownerController.updateQueueStatus);
router.post('/queue/toggle', ownerController.toggleQueue);
router.get('/slots', ownerController.getSlots);
router.get('/profile', ownerController.getProfile);
router.post('/profile', ownerController.updateProfile);
router.post('/profile/hours', ownerController.updateWorkingHours);

module.exports = router;
