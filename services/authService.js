const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const connection = require('../config/db.config');

const signToken = (user) => jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });

exports.signup = async (email, password) => {
  try {
    const hashed = await bcrypt.hash(password, 10);
    const query = `INSERT INTO users (email, password) VALUES (?, ?)`;
    const [result] = await connection.promise().query(query, [email, hashed]);

    return {
      id: result.insertId,
      email,
    };
  } catch (error) {
    if (error && error.code === 'ER_DUP_ENTRY') {
      const duplicateError = new Error('Email already exists');
      duplicateError.statusCode = 409;
      throw duplicateError;
    }
    throw error;
  }
};

exports.login = async (email, password) => {
  try {
    const [rows] = await connection.promise().query('SELECT id, email, password FROM users WHERE email = ?', [email]);
    if (!rows || rows.length === 0) {
      throw new Error('User not found');
    }

    const user = rows[0];
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      throw new Error('Invalid password');
    }

    const token = signToken(user);

    return { user: { id: user.id, email: user.email }, token };
  } catch (error) {
    throw error;
  }
};

exports.signToken = signToken;
