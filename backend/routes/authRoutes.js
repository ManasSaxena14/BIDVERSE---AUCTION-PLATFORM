const express = require('express');
const { signup, login, getMe, updateMe, changePassword } = require('../controllers/authController');
const { getNotifications } = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');
const { authValidation } = require('../middleware/validator');

const router = express.Router();

/**
 * Public Authentication Routes
 */
router.post('/signup', authValidation.signup, signup);
router.post('/login', authValidation.login, login);

/**
 * Private Identity Routes
 */
router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);
router.put('/password', protect, changePassword);
router.get('/notifications', protect, getNotifications);

module.exports = router;

