const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const connection = require('./db.config');
require('dotenv').config();

const opts = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET,
};

module.exports = (passport) => {
  const issueJwt = (user) => {
    const jwt = require('jsonwebtoken');
    return jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
  };

  const findOrCreateGoogleUser = async ({ email }) => {
    const [existingByEmail] = await connection.promise().query(
      'SELECT id, email FROM users WHERE email = ?',
      [email]
    );

    if (existingByEmail.length > 0) {
      return existingByEmail[0];
    }

    const placeholderPassword = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
    const [result] = await connection.promise().query(
      'INSERT INTO users (email, password) VALUES (?, ?)',
      [email, placeholderPassword]
    );

    return {
      id: result.insertId,
      email,
    };
  };

  passport.use(
    new JwtStrategy(opts, async (jwt_payload, done) => {
      try {
        const [rows] = await connection.promise().query('SELECT id, email FROM users WHERE id = ?', [jwt_payload.id]);
        if (rows && rows.length > 0) return done(null, rows[0]);
        return done(null, false);
      } catch (err) {
        return done(err, false);
      }
    })
  );

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;
          if (!email) {
            return done(new Error('Google account does not provide an email address'));
          }

          const user = await findOrCreateGoogleUser({
            email,
          });

          return done(null, {
            ...user,
            token: issueJwt(user),
          });
        } catch (err) {
          return done(err, false);
        }
      }
    )
  );
};
