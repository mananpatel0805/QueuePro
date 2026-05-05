const express = require('express');
const router = express.Router();
const queueApiController = require('../controllers/queueApiController');
const { apiProtect } = require('../middleware/auth');

router.get('/status/:id', queueApiController.getQueueStatus);
router.get('/business', apiProtect, queueApiController.getBusinessQueue);

module.exports = router;
