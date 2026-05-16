const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const connection = require('./db.config');
require('dotenv').config();

const opts = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET,
};

module.exports = (passport) => {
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
};
