// Wires the app together and starts the server
const express = require('express');
const path = require('path');
const publicRoutes = require('./src/routes/publicRoutes');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', publicRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, (err) => {
  if (err) {
    console.error('Server failed to start:', err.message);
    process.exit(1);
  }
  console.log(`E-Souk running on http://localhost:${PORT}`);
});
