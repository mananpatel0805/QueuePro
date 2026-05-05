const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.get('/', (req, res) => res.render('landing', { title: 'QueuePro - Smart Queue & Appointment Management' }));
router.get('/login', authController.getLogin);
router.post('/login', authController.postLogin);
router.get('/register', authController.getRegister);
router.post('/register', authController.postRegister);
router.get('/logout', authController.logout);
router.get('/dashboard', protect, authController.getDashboard);

module.exports = router;
