require('dotenv').config();
const express = require('express'), cors = require('cors');
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());
app.use('/api/auth', require('./routes/auth'));
app.use('/api/events', require('./routes/events'));
app.use('/api/registrations', require('./routes/registrations'));
app.use((err, req, res, next) => res.status(err.status || 500).json({ message: err.message }));
require('./config/db')().then(() =>
  app.listen(process.env.PORT || 5000, () => console.log('API running on port', process.env.PORT || 5000)));
