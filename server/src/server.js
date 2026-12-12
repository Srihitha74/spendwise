require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const { PORT = 5000, MONGO_URI = 'mongodb://127.0.0.1:27017/spendwise' } = process.env;

mongoose
  .connect(MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
