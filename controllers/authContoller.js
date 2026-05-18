const authService = require('../services/authService');
const passport = require('passport');


exports.signup = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const user = await authService.signup(email, password);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: user,
    });

  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Error signing up',
    });
  }
};
exports.login = async (req, res) => {
    try{
       const {email , password} = req.body;
       const result = await authService.login(email, password);
       res.status(200).json(result);
    }catch(error){
      res.status(error.statusCode || 500).json({ message: error.message });
    }
}

exports.googleAuth = passport.authenticate('google', {
  scope: ['profile', 'email'],
  session: false,
});

exports.googleCallback = (req, res, next) => {
  passport.authenticate('google', { session: false }, (err, user) => {
    if (err) {
      return res.status(500).json({ success: false, message: err.message || 'Google authentication failed' });
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Google authentication failed' });
    }

    const clientUrl = (process.env.FRONTEND_URL || '').replace(/\/$/, '');
    if (clientUrl) {
      const redirectUrl = new URL('/auth/google/callback', clientUrl);
      redirectUrl.searchParams.set('token', user.token);
      redirectUrl.searchParams.set('user', JSON.stringify({ id: user.id, email: user.email }));
      return res.redirect(redirectUrl.toString());
    }

    return res.status(200).json({
      success: true,
      message: 'Google authentication successful',
      data: { id: user.id, email: user.email, token: user.token },
    });
  })(req, res, next);
};

