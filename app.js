const express = require('express');

require('dotenv').config();
const app = express();
const passport = require('passport');
require('./config/passport')(passport);

app.use(express.json());
app.use(passport.initialize());

app.use('/api',require('./routes/index'));

module.exports = app;