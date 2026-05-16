const express = require('express');
const router = express.Router();
const passport = require('passport');

router.get('/dashboard', passport.authenticate('jwt', { session: false }), (req, res) => {
    res.status(200).json({
        message: 'Welcome to the protected dashboard.',
        user: req.user,
    });
});

module.exports = router;