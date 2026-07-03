require('dotenv').config();
const express = require('express');
const db = require('./config/db'); 
const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const cartRoutes = require('./routes/cartRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use('/api/cart', cartRoutes);
app.use('/api/payments', paymentRoutes);

app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'success', 
    message: 'ShopGo API is up and running smoothly!' 
  });
});

app.get('/api/test-db', async (req, res) => {
  try {
    const dbResult = await db.query('SELECT NOW()');
    res.status(200).json({
      status: 'success',
      message: 'Database is fully accessible!',
      timestamp: dbResult.rows[0].now
    });
  } catch (err) {
    console.error('Database connection test failed:', err);
    res.status(500).json({
      status: 'error',
      message: 'Could not connect to the database.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`[ShopGo] Server successfully running on port ${PORT}`);
});