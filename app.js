const express = require('express');
const app = express();
const passport = require('passport');
require('dotenv').config();
require('./config/passport')(passport);
const authController = require('./controllers/authContoller');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

app.get('/oauth2/redirect/google', authController.googleCallback);

app.use('/api',require('./routes/index'));

module.exports = app;