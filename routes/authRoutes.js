const express = require('express');
const router = express.Router();
const authController = require('../controllers/authContoller');

router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.get('/google', authController.googleAuth);
router.get('/google/callback', authController.googleCallback);
router.get('/oauth2/redirect/google', authController.googleCallback);

module.exports = router;